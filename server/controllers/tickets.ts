import { Request, Response } from 'express';
import { zammadService } from '../services/zammad';
import { storage } from '../storage';

export async function getTickets(req: Request, res: Response) {
  try {
    const { user, adUser } = req.session;
    
    if (!user && !adUser) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    
    let tickets = [];
    
    if (user) {
      // Customer tickets from Zammad
      const zammadTickets = await zammadService.getTicketsByCustomer(user.email);
      tickets = zammadTickets.map(ticket => zammadService.mapZammadToTicket(ticket));
    } else if (adUser) {
      // Employee tickets - could be assigned tickets or all tickets based on role
      const localTickets = await storage.getTicketsByADUser(adUser.id);
      tickets = localTickets;
    }
    
    res.json({ success: true, tickets });
  } catch (error: any) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ 
      success: false, 
      message: `Failed to fetch tickets: ${error.message}` 
    });
  }
}

export async function getTicketById(req: Request, res: Response) {
  try {
    const { user, adUser } = req.session;
    const { id } = req.params;
    
    if (!user && !adUser) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    
    let ticket;
    
    if (user) {
      // Get from Zammad
      const zammadTicket = await zammadService.getTicket(id);
      ticket = zammadService.mapZammadToTicket(zammadTicket);
    } else {
      // Get from local storage
      ticket = await storage.getTicket(parseInt(id));
    }
    
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    
    res.json({ success: true, ticket });
  } catch (error: any) {
    console.error(`Error fetching ticket ${req.params.id}:`, error);
    res.status(500).json({ 
      success: false, 
      message: `Failed to fetch ticket: ${error.message}` 
    });
  }
}
