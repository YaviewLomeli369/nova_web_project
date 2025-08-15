import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema,
  insertSiteConfigSchema,
  insertTestimonialSchema,
  insertFaqCategorySchema,
  insertFaqSchema,
  insertContactMessageSchema,
  insertContactInfoSchema,
  insertProductCategorySchema,
  insertProductSchema,
  insertOrderSchema,
  insertReservationSchema,
  insertSectionSchema,
} from "@shared/schema";

// Simple session management for demo
const sessions = new Map<string, string>(); // sessionId -> userId

// Security codes for admin creation (stored in memory)
const adminCreationCodes = new Map<string, { email: string; expiresAt: number; used: boolean }>();

function generateSessionId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function generateSecurityCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function requireAuth(req: any, res: any, next: any) {
  const sessionId = req.headers.authorization?.replace('Bearer ', '');
  if (!sessionId || !sessions.has(sessionId)) {
    return res.status(401).json({ message: "Authentication required" });
  }
  req.userId = sessions.get(sessionId);
  next();
}

function requireRole(roles: string[]) {
  return async (req: any, res: any, next: any) => {
    const user = await storage.getUser(req.userId);
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    req.user = user;
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const sessionId = generateSessionId();
      sessions.set(sessionId, user.id);
      
      res.json({ 
        token: sessionId,
        user: { ...user, password: undefined } 
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const user = await storage.createUser(userData);
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  // Generate security code for admin creation
  app.post("/api/auth/request-admin-code", async (req, res) => {
    try {
      const { email } = req.body;
      
      // Only allow specific email
      if (email !== "yaview.lomeli@gmail.com") {
        return res.status(403).json({ message: "Email no autorizado para crear cuentas administrativas" });
      }

      const code = generateSecurityCode();
      const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

      adminCreationCodes.set(code, {
        email,
        expiresAt,
        used: false
      });

      // Log the code to server console for security
      console.log(`\n🔐 CÓDIGO DE SEGURIDAD PARA CREAR ADMIN 🔐`);
      console.log(`Email: ${email}`);
      console.log(`Código: ${code}`);
      console.log(`Expira en 10 minutos`);
      console.log(`===============================\n`);

      res.json({ 
        message: "Código de seguridad generado. Revisa la consola del servidor.",
        codeGenerated: true
      });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Error al generar código" });
    }
  });

  // Special endpoint for creating superusers and admins with security code
  app.post("/api/auth/create-admin", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const { securityCode } = req.body;
      
      // Verify security code
      if (!securityCode) {
        return res.status(400).json({ message: "Código de seguridad requerido" });
      }

      const codeData = adminCreationCodes.get(securityCode);
      if (!codeData || codeData.used || Date.now() > codeData.expiresAt) {
        return res.status(400).json({ message: "Código de seguridad inválido o expirado" });
      }

      // Only allow creation of superuser, admin, and staff roles
      if (!['superuser', 'admin', 'staff'].includes(userData.role || '')) {
        return res.status(400).json({ message: "Invalid role. Only superuser, admin, and staff are allowed." });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Mark code as used
      codeData.used = true;

      const user = await storage.createUser(userData);
      
      console.log(`✅ Nueva cuenta administrativa creada:`);
      console.log(`Rol: ${user.role}`);
      console.log(`Usuario: ${user.username}`);
      console.log(`Email: ${user.email}\n`);

      res.json({ 
        message: `${userData.role} account created successfully`,
        user: { ...user, password: undefined } 
      });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.post("/api/auth/logout", requireAuth, (req, res) => {
    const sessionId = req.headers.authorization?.replace('Bearer ', '');
    if (sessionId) {
      sessions.delete(sessionId);
    }
    res.json({ message: "Logged out successfully" });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ ...user, password: undefined });
  });

  // Site config routes
  app.get("/api/config", async (req, res) => {
    const config = await storage.getSiteConfig();
    res.json(config);
  });

  app.put("/api/config", requireAuth, requireRole(['superuser', 'admin']), async (req, res) => {
    try {
      const config = await storage.getSiteConfig();
      if (!config) {
        return res.status(404).json({ message: "Config not found" });
      }
      
      const updatedConfig = await storage.updateSiteConfig(config.id, {
        config: req.body.config,
        updatedBy: req.userId,
      });
      
      res.json(updatedConfig);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  // Users routes
  app.get("/api/users", requireAuth, requireRole(['superuser', 'admin']), async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users.map(user => ({ ...user, password: undefined })));
  });

  app.put("/api/users/:id", requireAuth, requireRole(['superuser']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedUser = await storage.updateUser(id, req.body);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...updatedUser, password: undefined });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  // Testimonials routes
  app.get("/api/testimonials", async (req, res) => {
    const testimonials = await storage.getAllTestimonials();
    res.json(testimonials);
  });

  app.post("/api/testimonials", async (req, res) => {
    try {
      const testimonialData = insertTestimonialSchema.parse(req.body);
      const testimonial = await storage.createTestimonial(testimonialData);
      res.json(testimonial);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/testimonials/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedTestimonial = await storage.updateTestimonial(id, req.body);
      if (!updatedTestimonial) {
        return res.status(404).json({ message: "Testimonial not found" });
      }
      res.json(updatedTestimonial);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.delete("/api/testimonials/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    const { id } = req.params;
    const deleted = await storage.deleteTestimonial(id);
    if (!deleted) {
      return res.status(404).json({ message: "Testimonial not found" });
    }
    res.json({ message: "Testimonial deleted successfully" });
  });

  // FAQ Categories routes
  app.get("/api/faq-categories", async (req, res) => {
    const categories = await storage.getAllFaqCategories();
    res.json(categories);
  });

  app.post("/api/faq-categories", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const categoryData = insertFaqCategorySchema.parse(req.body);
      const category = await storage.createFaqCategory(categoryData);
      res.json(category);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/faq-categories/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedCategory = await storage.updateFaqCategory(id, req.body);
      if (!updatedCategory) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(updatedCategory);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.delete("/api/faq-categories/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    const { id } = req.params;
    const deleted = await storage.deleteFaqCategory(id);
    if (!deleted) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json({ message: "Category deleted successfully" });
  });

  // FAQs routes
  app.get("/api/faqs", async (req, res) => {
    const { categoryId } = req.query;
    let faqs;
    
    if (categoryId) {
      faqs = await storage.getFaqsByCategory(categoryId as string);
    } else {
      faqs = await storage.getAllFaqs();
    }
    
    res.json(faqs);
  });

  app.post("/api/faqs", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const faqData = insertFaqSchema.parse(req.body);
      const faq = await storage.createFaq(faqData);
      res.json(faq);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/faqs/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedFaq = await storage.updateFaq(id, req.body);
      if (!updatedFaq) {
        return res.status(404).json({ message: "FAQ not found" });
      }
      res.json(updatedFaq);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/faqs/:id/increment-views", async (req, res) => {
    try {
      const { id } = req.params;
      const faq = await storage.getFaq(id);
      if (!faq) {
        return res.status(404).json({ message: "FAQ not found" });
      }
      
      const updatedFaq = await storage.updateFaq(id, {
        views: (faq.views || 0) + 1
      });
      
      res.json(updatedFaq);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/faqs/:id/vote-helpful", async (req, res) => {
    try {
      const { id } = req.params;
      const faq = await storage.getFaq(id);
      if (!faq) {
        return res.status(404).json({ message: "FAQ not found" });
      }
      
      const updatedFaq = await storage.updateFaq(id, {
        helpfulVotes: (faq.helpfulVotes || 0) + 1
      });
      
      res.json(updatedFaq);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.delete("/api/faqs/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    const { id } = req.params;
    const deleted = await storage.deleteFaq(id);
    if (!deleted) {
      return res.status(404).json({ message: "FAQ not found" });
    }
    res.json({ message: "FAQ deleted successfully" });
  });

  // Contact messages routes
  app.get("/api/contact/messages", async (req, res) => {
    const messages = await storage.getAllContactMessages();
    res.json(messages);
  });

  app.post("/api/contact/messages", async (req, res) => {
    try {
      const messageData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(messageData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/contact/messages/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedMessage = await storage.updateContactMessage(id, req.body);
      if (!updatedMessage) {
        return res.status(404).json({ message: "Message not found" });
      }
      res.json(updatedMessage);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.delete("/api/contact/messages/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    const { id } = req.params;
    const deleted = await storage.deleteContactMessage(id);
    if (!deleted) {
      return res.status(404).json({ message: "Message not found" });
    }
    res.json({ message: "Message deleted successfully" });
  });

  // Contact info routes
  app.get("/api/contact/info", async (req, res) => {
    const info = await storage.getContactInfo();
    res.json(info);
  });

  app.put("/api/contact/info", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const info = await storage.getContactInfo();
      let updatedInfo;
      
      if (info) {
        updatedInfo = await storage.updateContactInfo(info.id, req.body);
      } else {
        const infoData = insertContactInfoSchema.parse(req.body);
        updatedInfo = await storage.createContactInfo(infoData);
      }
      
      res.json(updatedInfo);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  // Sections routes
  app.get("/api/sections", async (req, res) => {
    const sections = await storage.getAllSections();
    res.json(sections);
  });

  app.post("/api/sections", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const sectionData = insertSectionSchema.parse(req.body);
      const section = await storage.createSection(sectionData);
      res.json(section);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/sections/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedSection = await storage.updateSection(id, req.body);
      if (!updatedSection) {
        return res.status(404).json({ message: "Section not found" });
      }
      res.json(updatedSection);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.delete("/api/sections/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    const { id } = req.params;
    const deleted = await storage.deleteSection(id);
    if (!deleted) {
      return res.status(404).json({ message: "Section not found" });
    }
    res.json({ message: "Section deleted successfully" });
  });

  // Reservations routes
  app.get("/api/reservations", requireAuth, requireRole(['admin', 'superuser', 'staff']), async (req, res) => {
    const reservations = await storage.getAllReservations();
    res.json(reservations);
  });

  app.post("/api/reservations", async (req, res) => {
    try {
      const reservationData = insertReservationSchema.parse(req.body);
      const reservation = await storage.createReservation(reservationData);
      res.json(reservation);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/reservations/:id", requireAuth, requireRole(['admin', 'superuser', 'staff']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedReservation = await storage.updateReservation(id, req.body);
      if (!updatedReservation) {
        return res.status(404).json({ message: "Reservation not found" });
      }
      res.json(updatedReservation);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.delete("/api/reservations/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    const { id } = req.params;
    const deleted = await storage.deleteReservation(id);
    if (!deleted) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    res.json({ message: "Reservation deleted successfully" });
  });

  // Blog routes
  app.get("/api/blog", async (req, res) => {
    const posts = await storage.getAllBlogPosts();
    res.json(posts);
  });

  app.post("/api/blog", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const postData = {
        ...req.body,
        authorId: req.userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      const post = await storage.createBlogPost(postData);
      res.json(post);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.put("/api/blog/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    try {
      const { id } = req.params;
      const updatedPost = await storage.updateBlogPost(id, { ...req.body, updatedAt: new Date() });
      if (!updatedPost) {
        return res.status(404).json({ message: "Blog post not found" });
      }
      res.json(updatedPost);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  app.delete("/api/blog/:id", requireAuth, requireRole(['admin', 'superuser']), async (req, res) => {
    const { id } = req.params;
    const deleted = await storage.deleteBlogPost(id);
    if (!deleted) {
      return res.status(404).json({ message: "Blog post not found" });
    }
    res.json({ message: "Blog post deleted successfully" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
