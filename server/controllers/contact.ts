import { Request, Response } from 'express';
import { contactFormSchema } from '@shared/schema';
import { zammadService } from '../services/zammad';
import { storage } from '../storage';

export async function submitContactForm(req: Request, res: Response) {
  try {
    const contactData = contactFormSchema.parse(req.body);
    
    // Create ticket in Zammad
    const zammadTicket = await zammadService.createContactTicket(contactData);
    
    // Also store locally for tracking
    const localTicket = await storage.createTicket({
      ticketId: zammadTicket.id.toString(),
      subject: zammadTicket.title,
      description: contactData.message,
      status: 'open',
      priority: 'medium',
      userId: null,
      adUserId: null
    });
    
    res.json({ 
      success: true, 
      message: 'Your message has been sent successfully! We\'ll get back to you soon.',
      ticketId: zammadTicket.id,
      ticketNumber: zammadTicket.number
    });
  } catch (error: any) {
    console.error('Contact form submission error:', error);
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ 
        success: false, 
        message: 'Please check your form data',
        errors: error.errors
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send your message. Please try again or contact us directly.' 
    });
  }
}

export async function getApplicationLinks(req: Request, res: Response) {
  try {
    const { adUser } = req.session;
    
    if (!adUser) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    
    const applications = await storage.getApplicationLinksByRole(adUser.role);
    
    res.json({ success: true, applications });
  } catch (error: any) {
    console.error('Error fetching application links:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch applications' 
    });
  }
}
