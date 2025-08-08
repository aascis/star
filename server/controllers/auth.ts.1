import { Request, Response } from 'express';
import { storage } from '../storage';
import { employeeLoginSchema, customerLoginSchema } from '@shared/schema';

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: number;
      email: string;
      fullName: string;
      role: string;
      companyName?: string;
    };
    adUser?: {
      id: number;
      username: string;
      fullName: string;
      department?: string;
      role: string;
    };
  }
}

export async function employeeLogin(req: Request, res: Response) {
  try {
    const loginData = employeeLoginSchema.parse(req.body);
    
    // TODO: Implement actual Active Directory authentication
    // For now, simulate AD authentication
    const { username, password } = loginData;
    
    // Simulate AD lookup
    let adUser = await storage.getADUserByUsername(username);
    
    if (!adUser) {
      // Create AD user on first login (simulating AD sync)
      adUser = await storage.createADUser({
        username,
        email: `${username}@star.ca`,
        fullName: username.charAt(0).toUpperCase() + username.slice(1),
        department: "IT Department",
        role: "employee"
      });
    }
    
    // Update last login
    await storage.updateADUserLastLogin(adUser.id);
    
    // Create session
    const session = await storage.createSession(undefined, adUser.id);
    
    // Store in session
    req.session.adUser = {
      id: adUser.id,
      username: adUser.username,
      fullName: adUser.fullName || adUser.username,
      department: adUser.department,
      role: adUser.role
    };
    
    res.json({ 
      success: true, 
      user: req.session.adUser,
      sessionId: session.id
    });
  } catch (error: any) {
    console.error('Employee login error:', error);
    res.status(401).json({ 
      success: false, 
      message: 'Invalid credentials or authentication failed' 
    });
  }
}

export async function customerLogin(req: Request, res: Response) {
  try {
    const loginData = customerLoginSchema.parse(req.body);
    
    // Find customer by email
    const user = await storage.getUserByEmail(loginData.email);
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }
    
    // TODO: Implement proper password verification
    // For now, simulate password check
    if (loginData.password !== 'password') {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }
    
    // Create session
    const session = await storage.createSession(user.id);
    
    // Store in session
    req.session.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      companyName: user.companyName
    };
    
    res.json({ 
      success: true, 
      user: req.session.user,
      sessionId: session.id
    });
  } catch (error: any) {
    console.error('Customer login error:', error);
    res.status(401).json({ 
      success: false, 
      message: 'Invalid credentials' 
    });
  }
}

export async function logout(req: Request, res: Response) {
  try {
    // Clear session
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destruction error:', err);
        return res.status(500).json({ success: false, message: 'Logout failed' });
      }
      
      res.clearCookie('connect.sid');
      res.json({ success: true, message: 'Logged out successfully' });
    });
  } catch (error: any) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
}

export async function getCurrentUser(req: Request, res: Response) {
  try {
    if (req.session.user) {
      res.json({ success: true, user: req.session.user, type: 'customer' });
    } else if (req.session.adUser) {
      res.json({ success: true, user: req.session.adUser, type: 'employee' });
    } else {
      res.status(401).json({ success: false, message: 'Not authenticated' });
    }
  } catch (error: any) {
    console.error('Get current user error:', error);
    res.status(500).json({ success: false, message: 'Failed to get user info' });
  }
}
