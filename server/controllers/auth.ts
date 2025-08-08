import { Request, Response } from 'express';
import { storage } from '../storage';
import { employeeLoginSchema, customerLoginSchema } from '@shared/schema';
import * as argon2 from 'argon2';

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
    
    // Find customer by email with password from Zammad database
    const userWithPassword = await storage.getUserByEmailWithPassword(loginData.email);
    
    if (!userWithPassword) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }
    
    // Verify password using Argon2
    let passwordValid = false;
    try {
      passwordValid = await argon2.verify(userWithPassword.password, loginData.password);
    } catch (error) {
      console.error('Password verification error:', error);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }
    
    if (!passwordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }
    
    // Create session
    const session = await storage.createSession(userWithPassword.id);
    
    // Store in session (without password)
    const { password, ...userWithoutPassword } = userWithPassword;
    req.session.user = userWithoutPassword;
    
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
    // Clear session data
    req.session.user = undefined;
    req.session.adUser = undefined;
    
    // Destroy session
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destruction error:', err);
      }
    });
    
    res.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (error: any) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Logout failed' 
    });
  }
}

export async function getMe(req: Request, res: Response) {
  try {
    if (req.session.user) {
      return res.json({ 
        success: true, 
        user: req.session.user,
        type: 'customer'
      });
    }
    
    if (req.session.adUser) {
      return res.json({ 
        success: true, 
        user: req.session.adUser,
        type: 'employee'
      });
    }
    
    res.status(401).json({ 
      success: false, 
      message: 'Not authenticated' 
    });
  } catch (error: any) {
    console.error('Get me error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Authentication check failed' 
    });
  }
}
