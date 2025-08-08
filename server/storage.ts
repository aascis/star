import { 
  users, 
  adUsers, 
  sessions, 
  tickets, 
  applicationLinks,
  type User, 
  type InsertUser,
  type ADUser,
  type InsertADUser,
  type Session,
  type Ticket,
  type InsertTicket,
  type ApplicationLink,
  type InsertApplicationLink
} from "@shared/schema";
import { randomUUID } from "crypto";
import * as argon2 from 'argon2';
import { Pool } from 'pg';

// Add database connection
const pool = new Pool({
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT || '5432'),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByEmailWithPassword(email: string): Promise<User & { password: string } | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined>;

  // AD User operations
  getADUser(id: number): Promise<ADUser | undefined>;
  getADUserByUsername(username: string): Promise<ADUser | undefined>;
  createADUser(user: InsertADUser): Promise<ADUser>;
  updateADUserLastLogin(id: number): Promise<void>;

  // Session operations
  createSession(userId?: number, adUserId?: number, expiresAt?: Date): Promise<Session>;
  getSession(sessionId: string): Promise<Session | undefined>;
  deleteSession(sessionId: string): Promise<void>;
  deleteExpiredSessions(): Promise<void>;

  // Ticket operations
  getTicket(id: number): Promise<Ticket | undefined>;
  getTicketsByUser(userId: number): Promise<Ticket[]>;
  getTicketsByADUser(adUserId: number): Promise<Ticket[]>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicket(id: number, updates: Partial<InsertTicket>): Promise<Ticket | undefined>;

  // Application Links
  getApplicationLinks(): Promise<ApplicationLink[]>;
  getApplicationLinksByRole(role: string): Promise<ApplicationLink[]>;
  createApplicationLink(link: InsertApplicationLink): Promise<ApplicationLink>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private adUsers: Map<number, ADUser>;
  private sessions: Map<string, Session>;
  private tickets: Map<number, Ticket>;
  private applicationLinks: Map<number, ApplicationLink>;
  
  private currentUserId: number;
  private currentADUserId: number;
  private currentTicketId: number;
  private currentApplicationLinkId: number;

  constructor() {
    this.users = new Map();
    this.adUsers = new Map();
    this.sessions = new Map();
    this.tickets = new Map();
    this.applicationLinks = new Map();
    
    this.currentUserId = 1;
    this.currentADUserId = 1;
    this.currentTicketId = 1;
    this.currentApplicationLinkId = 1;

    this.seedApplicationLinks();
  }

  private seedApplicationLinks() {
    const defaultApps: InsertApplicationLink[] = [
      {
        name: "FleetDM",
        url: "https://fleet.star.ca",
        description: "Mobile Device Management",
        icon: "fas fa-shield-alt",
        category: "Security",
        requiredRoles: ["admin", "employee"],
        isActive: true,
        order: 1
      },
      {
        name: "Wazuh",
        url: "https://wazuh.star.ca",
        description: "Security Monitoring Platform",
        icon: "fas fa-eye",
        category: "Security", 
        requiredRoles: ["admin", "employee"],
        isActive: true,
        order: 2
      },
      {
        name: "Gitea",
        url: "https://git.star.ca",
        description: "Git Repository Hosting",
        icon: "fas fa-code-branch",
        category: "Development",
        requiredRoles: ["admin", "employee"],
        isActive: true,
        order: 3
      },
      {
        name: "Portainer",
        url: "https://portainer.star.ca",
        description: "Docker Container Management",
        icon: "fas fa-cube",
        category: "Development",
        requiredRoles: ["admin"],
        isActive: true,
        order: 4
      },
      {
        name: "Nagios",
        url: "https://nagios.star.ca",
        description: "Network Monitoring System",
        icon: "fas fa-chart-line",
        category: "Development",
        requiredRoles: ["admin", "employee"],
        isActive: true,
        order: 5
      },
      {
        name: "Zimbra",
        url: "https://mail.star.ca",
        description: "Email & Collaboration Platform",
        icon: "fas fa-envelope",
        category: "Communication",
        requiredRoles: ["admin", "employee"],
        isActive: true,
        order: 6
      },
      {
        name: "OnlyOffice",
        url: "https://office.star.ca",
        description: "Document Collaboration Suite",
        icon: "fas fa-file-alt",
        category: "Communication",
        requiredRoles: ["admin", "employee"],
        isActive: true,
        order: 7
      }
    ];

    defaultApps.forEach(app => {
      this.createApplicationLink(app);
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByEmailWithPassword(email: string): Promise<User & { password: string } | undefined> {
    try {
      const result = await pool.query(
        'SELECT id, login as email, email, firstname, lastname, password, active FROM users WHERE email = $1 AND active = true',
        [email]
      );
      
      if (result.rows.length === 0) {
        return undefined;
      }
      
      const row = result.rows[0];
      return {
        id: row.id,
        email: row.email,
        fullName: `${row.firstname} ${row.lastname}`,
        role: 'customer',
        companyName: '',
        password: row.password
      };
    } catch (error) {
      console.error('Error fetching user with password:', error);
      return undefined;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      id,
      ...insertUser
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getADUser(id: number): Promise<ADUser | undefined> {
    return this.adUsers.get(id);
  }

  async getADUserByUsername(username: string): Promise<ADUser | undefined> {
    return Array.from(this.adUsers.values()).find(user => user.username === username);
  }

  async createADUser(insertADUser: InsertADUser): Promise<ADUser> {
    const id = this.currentADUserId++;
    const adUser: ADUser = {
      id,
      lastLogin: new Date(),
      ...insertADUser
    };
    this.adUsers.set(id, adUser);
    return adUser;
  }

  async updateADUserLastLogin(id: number): Promise<void> {
    const user = this.adUsers.get(id);
    if (user) {
      user.lastLogin = new Date();
      this.adUsers.set(id, user);
    }
  }

  async createSession(userId?: number, adUserId?: number, expiresAt?: Date): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      id,
      userId,
      adUserId,
      expiresAt: expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      createdAt: new Date()
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(sessionId: string): Promise<Session | undefined> {
    return this.sessions.get(sessionId);
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
  }

  async deleteExpiredSessions(): Promise<void> {
    const now = new Date();
    for (const [id, session] of this.sessions.entries()) {
      if (session.expiresAt < now) {
        this.sessions.delete(id);
      }
    }
  }

  async getTicket(id: number): Promise<Ticket | undefined> {
    return this.tickets.get(id);
  }

  async getTicketsByUser(userId: number): Promise<Ticket[]> {
    return Array.from(this.tickets.values()).filter(ticket => ticket.userId === userId);
  }

  async getTicketsByADUser(adUserId: number): Promise<Ticket[]> {
    return Array.from(this.tickets.values()).filter(ticket => ticket.adUserId === adUserId);
  }

  async createTicket(insertTicket: InsertTicket): Promise<Ticket> {
    const id = this.currentTicketId++;
    const ticket: Ticket = {
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...insertTicket
    };
    this.tickets.set(id, ticket);
    return ticket;
  }

  async updateTicket(id: number, updates: Partial<InsertTicket>): Promise<Ticket | undefined> {
    const ticket = this.tickets.get(id);
    if (!ticket) return undefined;
    
    const updatedTicket = { 
      ...ticket, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.tickets.set(id, updatedTicket);
    return updatedTicket;
  }

  async getApplicationLinks(): Promise<ApplicationLink[]> {
    return Array.from(this.applicationLinks.values())
      .filter(app => app.isActive)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getApplicationLinksByRole(role: string): Promise<ApplicationLink[]> {
    return Array.from(this.applicationLinks.values())
      .filter(app => app.isActive && app.requiredRoles.includes(role))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async createApplicationLink(insertLink: InsertApplicationLink): Promise<ApplicationLink> {
    const id = this.currentApplicationLinkId++;
    const link: ApplicationLink = {
      id,
      ...insertLink
    };
    this.applicationLinks.set(id, link);
    return link;
  }
}

export const storage = new MemStorage();
