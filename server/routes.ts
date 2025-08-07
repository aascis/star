import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import MemoryStore from "memorystore";
import { employeeLogin, customerLogin, logout, getCurrentUser } from "./controllers/auth";
import { getTickets, getTicketById } from "./controllers/tickets";
import { submitContactForm, getApplicationLinks } from "./controllers/contact";

const MemoryStoreSession = MemoryStore(session);

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(session({
    store: new MemoryStoreSession({
      checkPeriod: 86400000 // prune expired entries every 24h
    }),
    secret: process.env.SESSION_SECRET || 'star-solutions-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Authentication routes
  app.post("/api/auth/employee-login", employeeLogin);
  app.post("/api/auth/customer-login", customerLogin);
  app.post("/api/auth/logout", logout);
  app.get("/api/auth/me", getCurrentUser);

  // Contact form
  app.post("/api/contact", submitContactForm);

  // Tickets
  app.get("/api/tickets", getTickets);
  app.get("/api/tickets/:id", getTicketById);

  // Application links (for employees)
  app.get("/api/applications", getApplicationLinks);

  const httpServer = createServer(app);
  return httpServer;
}
