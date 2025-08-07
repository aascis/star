import fetch from 'node-fetch';
import { Ticket } from '@shared/schema';

const ZAMMAD_URL = process.env.ZAMMAD_URL || '';
const ZAMMAD_TOKEN = process.env.ZAMMAD_TOKEN || '';

class ZammadService {
  private baseUrl: string;
  private token: string;

  constructor() {
    if (!ZAMMAD_URL) {
      console.warn('ZAMMAD_URL environment variable is not set. Zammad integration will not work.');
    }
    
    if (!ZAMMAD_TOKEN) {
      console.warn('ZAMMAD_TOKEN environment variable is not set. Zammad integration will not work.');
    }
    
    this.baseUrl = ZAMMAD_URL;
    this.token = ZAMMAD_TOKEN;
  }

  private async request(endpoint: string, method: string = 'GET', data?: any): Promise<any> {
    if (!this.baseUrl || !this.token) {
      throw new Error('Zammad is not configured. Please set ZAMMAD_URL and ZAMMAD_TOKEN environment variables.');
    }
    
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Authorization': `Token token=${this.token}`,
      'Content-Type': 'application/json'
    };
    
    const options: any = {
      method,
      headers
    };
    
    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }
    
    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Zammad API error: ${response.status} ${response.statusText} - ${errorText}`);
      }
      
      if (response.status === 204 || response.headers.get('content-length') === '0') {
        return {};
      }
      
      return await response.json();
    } catch (error: any) {
      console.error(`Zammad API request failed: ${error.message}`);
      throw error;
    }
  }
  
  async getTicketsByCustomer(email: string): Promise<any[]> {
    try {
      const searchResult = await this.request(`/api/v1/users/search?query=${encodeURIComponent(email)}`);
      
      if (!searchResult || !searchResult.length) {
        return [];
      }
      
      const customer = searchResult[0];
      const tickets = await this.request(`/api/v1/tickets/search?query=customer.id:${customer.id}`);
      
      return tickets || [];
    } catch (error) {
      console.error(`Error getting tickets for customer ${email}:`, error);
      throw error;
    }
  }
  
  async getTicket(ticketId: string): Promise<any> {
    return await this.request(`/api/v1/tickets/${ticketId}`);
  }
  
  async createTicket(ticketData: any): Promise<any> {
    let customerId;
    
    if (ticketData.customer) {
      const customerResult = await this.findOrCreateCustomer({
        email: ticketData.customer.email,
        name: ticketData.customer.name
      });
      customerId = customerResult.id;
    }
    
    const ticketPayload = {
      ...ticketData,
      customer_id: customerId
    };
    
    return await this.request('/api/v1/tickets', 'POST', ticketPayload);
  }
  
  async findOrCreateCustomer(userData: {
    email: string;
    name: string;
    phone?: string;
    company?: string;
  }): Promise<any> {
    try {
      const searchResult = await this.request(`/api/v1/users/search?query=${encodeURIComponent(userData.email)}`);
      
      if (searchResult && searchResult.length > 0) {
        return searchResult[0];
      }
      
      const newCustomer = await this.request('/api/v1/users', 'POST', {
        email: userData.email,
        firstname: userData.name.split(' ')[0] || '',
        lastname: userData.name.split(' ').slice(1).join(' ') || '',
        phone: userData.phone || '',
        organization: userData.company || '',
        role_ids: [3] // Customer role in Zammad
      });
      
      return newCustomer;
    } catch (error) {
      console.error(`Error finding or creating customer ${userData.email}:`, error);
      throw error;
    }
  }

  async createContactTicket(contactData: {
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    subject: string;
    message: string;
  }): Promise<any> {
    try {
      // Find or create customer
      const customer = await this.findOrCreateCustomer({
        email: contactData.email,
        name: contactData.fullName,
        phone: contactData.phone,
        company: contactData.companyName
      });

      // Map subject to appropriate group
      const subjectMapping: { [key: string]: string } = {
        general: "General Inquiry",
        sales: "Sales Question", 
        support: "Technical Support",
        partnership: "Partnership Opportunity",
        careers: "Careers"
      };

      const ticketTitle = subjectMapping[contactData.subject] || "General Inquiry";

      // Create ticket
      const ticket = await this.request('/api/v1/tickets', 'POST', {
        title: `${ticketTitle} - ${contactData.fullName}`,
        customer_id: customer.id,
        group: 'Sales', // Assign to sales group
        state_id: 1, // New
        priority_id: 2, // Normal
        article: {
          subject: ticketTitle,
          body: `
Company: ${contactData.companyName}
Phone: ${contactData.phone}
Subject: ${ticketTitle}

Message:
${contactData.message}
          `.trim(),
          type: 'note',
          internal: false,
        }
      });

      return ticket;
    } catch (error) {
      console.error('Error creating contact ticket:', error);
      throw error;
    }
  }
  
  mapZammadToTicket(zammadTicket: any): Partial<Ticket> {
    if (!zammadTicket) {
      return {};
    }
    
    return {
      ticketId: zammadTicket.id?.toString(),
      subject: zammadTicket.title,
      description: this.getTicketDescription(zammadTicket),
      status: this.mapZammadStatusToInternal(zammadTicket.state_id),
      priority: this.mapZammadPriorityToInternal(zammadTicket.priority_id)
    };
  }
  
  private getTicketDescription(zammadTicket: any): string {
    if (zammadTicket.articles && zammadTicket.articles.length > 0) {
      return zammadTicket.articles[0].body || '';
    }
    return '';
  }
  
  private mapZammadStatusToInternal(stateId: number): 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed' {
    switch (stateId) {
      case 1: return 'open';
      case 2: return 'in_progress';
      case 3:
      case 5: return 'pending';
      case 4:
      case 6:
      case 7: return 'closed';
      default: return 'open';
    }
  }
  
  private mapZammadPriorityToInternal(priorityId: number): 'low' | 'medium' | 'high' | 'critical' {
    switch (priorityId) {
      case 1: return 'low';
      case 2: return 'medium';
      case 3: return 'high';
      case 4: return 'critical';
      default: return 'medium';
    }
  }
}

export const zammadService = new ZammadService();
