import { randomUUID } from "crypto";
import type { 
  User, InsertUser, 
  SiteConfig, InsertSiteConfig,
  Testimonial, InsertTestimonial,
  FaqCategory, InsertFaqCategory,
  Faq, InsertFaq,
  ContactMessage, InsertContactMessage,
  ContactInfo, InsertContactInfo,
  ProductCategory, InsertProductCategory,
  Product, InsertProduct,
  Order, InsertOrder,
  Reservation, InsertReservation,
  Section, InsertSection,
  BlogPost, InsertBlogPost
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  
  // Site Config
  getSiteConfig(): Promise<SiteConfig | undefined>;
  createSiteConfig(config: InsertSiteConfig): Promise<SiteConfig>;
  updateSiteConfig(id: string, config: Partial<SiteConfig>): Promise<SiteConfig | undefined>;
  
  // Testimonials
  getAllTestimonials(): Promise<Testimonial[]>;
  getTestimonial(id: string): Promise<Testimonial | undefined>;
  createTestimonial(testimonial: InsertTestimonial): Promise<Testimonial>;
  updateTestimonial(id: string, updates: Partial<Testimonial>): Promise<Testimonial | undefined>;
  deleteTestimonial(id: string): Promise<boolean>;
  
  // FAQ Categories
  getAllFaqCategories(): Promise<FaqCategory[]>;
  getFaqCategory(id: string): Promise<FaqCategory | undefined>;
  createFaqCategory(category: InsertFaqCategory): Promise<FaqCategory>;
  updateFaqCategory(id: string, updates: Partial<FaqCategory>): Promise<FaqCategory | undefined>;
  deleteFaqCategory(id: string): Promise<boolean>;
  
  // FAQs
  getAllFaqs(): Promise<Faq[]>;
  getFaq(id: string): Promise<Faq | undefined>;
  getFaqsByCategory(categoryId: string): Promise<Faq[]>;
  createFaq(faq: InsertFaq): Promise<Faq>;
  updateFaq(id: string, updates: Partial<Faq>): Promise<Faq | undefined>;
  deleteFaq(id: string): Promise<boolean>;
  
  // Contact Messages
  getAllContactMessages(): Promise<ContactMessage[]>;
  getContactMessage(id: string): Promise<ContactMessage | undefined>;
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  updateContactMessage(id: string, updates: Partial<ContactMessage>): Promise<ContactMessage | undefined>;
  deleteContactMessage(id: string): Promise<boolean>;
  
  // Contact Info
  getContactInfo(): Promise<ContactInfo | undefined>;
  createContactInfo(info: InsertContactInfo): Promise<ContactInfo>;
  updateContactInfo(id: string, updates: Partial<ContactInfo>): Promise<ContactInfo | undefined>;
  
  // Product Categories
  getAllProductCategories(): Promise<ProductCategory[]>;
  getProductCategory(id: string): Promise<ProductCategory | undefined>;
  createProductCategory(category: InsertProductCategory): Promise<ProductCategory>;
  updateProductCategory(id: string, updates: Partial<ProductCategory>): Promise<ProductCategory | undefined>;
  deleteProductCategory(id: string): Promise<boolean>;
  
  // Products
  getAllProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByCategory(categoryId: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Orders
  getAllOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByUser(userId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined>;
  
  // Reservations
  getAllReservations(): Promise<Reservation[]>;
  getReservation(id: string): Promise<Reservation | undefined>;
  getReservationsByUser(userId: string): Promise<Reservation[]>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservation(id: string, updates: Partial<Reservation>): Promise<Reservation | undefined>;
  deleteReservation(id: string): Promise<boolean>;
  
  // Blog
  getAllBlogPosts(): Promise<BlogPost[]>;
  getBlogPost(id: string): Promise<BlogPost | undefined>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: string, updates: Partial<BlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: string): Promise<boolean>;
  
  // Sections
  getAllSections(): Promise<Section[]>;
  getSection(id: string): Promise<Section | undefined>;
  createSection(section: InsertSection): Promise<Section>;
  updateSection(id: string, updates: Partial<Section>): Promise<Section | undefined>;
  deleteSection(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private siteConfigs: Map<string, SiteConfig>;
  private testimonials: Map<string, Testimonial>;
  private faqCategories: Map<string, FaqCategory>;
  private faqs: Map<string, Faq>;
  private contactMessages: Map<string, ContactMessage>;
  private contactInfos: Map<string, ContactInfo>;
  private productCategories: Map<string, ProductCategory>;
  private products: Map<string, Product>;
  private orders: Map<string, Order>;
  private reservations: Map<string, Reservation>;
  private sections: Map<string, Section>;
  private blogPosts: Map<string, BlogPost>;

  constructor() {
    this.users = new Map();
    this.siteConfigs = new Map();
    this.testimonials = new Map();
    this.faqCategories = new Map();
    this.faqs = new Map();
    this.contactMessages = new Map();
    this.contactInfos = new Map();
    this.productCategories = new Map();
    this.products = new Map();
    this.orders = new Map();
    this.reservations = new Map();
    this.sections = new Map();
    this.blogPosts = new Map();
    
    // Initialize with default superuser
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    // Create default superuser
    const superuser: User = {
      id: randomUUID(),
      username: "superuser",
      email: "admin@sistema.com",
      password: "admin123", // In production, this should be hashed
      role: "superuser",
      isActive: true,
    };
    this.users.set(superuser.id, superuser);

    // Create default site config
    const defaultConfig: SiteConfig = {
      id: randomUUID(),
      config: {
        frontpage: {
          apariencia: {
            color_primario: "#3B82F6",
            color_secundario: "#8B5CF6",
            tipografia: "Inter",
            tamanio_titulos: "2rem",
            tamanio_texto: "1rem",
          },
          contenidos: {
            titulo: "Bienvenido a Nuestro Sistema Modular",
            subtitulo: "Calidad y Servicio a tu Alcance",
          },
          seo: {
            meta_title: "Sistema Modular | Inicio",
            meta_description: "Sistema web modular y personalizable",
            keywords: ["sistema", "modular", "web"],
          },
          modulos: {
            landing: { activo: true },
            testimonios: { activo: true },
            faqs: { activo: true },
            contacto: { activo: true },
            tienda: { activo: true },
            reservas: { activo: false },
            blog: { activo: false },
          },
        },
      },
      version: "1.0.0",
      lastUpdated: new Date(),
      updatedBy: superuser.id,
    };
    this.siteConfigs.set(defaultConfig.id, defaultConfig);

    // Create default contact info
    const contactInfo: ContactInfo = {
      id: randomUUID(),
      phone: "+1 234 567 8900",
      email: "contacto@sistema.com",
      address: "123 Main St, Ciudad, País",
      hours: "Lunes a Viernes: 9:00 AM - 6:00 PM",
      socialLinks: {
        facebook: "https://facebook.com/sistema",
        instagram: "https://instagram.com/sistema",
      },
    };
    this.contactInfos.set(contactInfo.id, contactInfo);

    // Create default FAQ categories
    const generalCategory: FaqCategory = {
      id: randomUUID(),
      name: "General",
      description: "Preguntas generales sobre nuestros servicios",
      order: 1,
    };
    this.faqCategories.set(generalCategory.id, generalCategory);

    // Create sample sections
    const heroSection: Section = {
      id: randomUUID(),
      name: "Hero",
      title: "Bienvenido a Nuestro Sistema",
      content: "Descubre todas las funcionalidades de nuestro sistema modular",
      type: "hero",
      order: 1,
      isActive: true,
      config: {
        backgroundColor: "#3B82F6",
        textColor: "#FFFFFF",
      },
    };
    this.sections.set(heroSection.id, heroSection);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || 'cliente',
      isActive: insertUser.isActive ?? true,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Site Config
  async getSiteConfig(): Promise<SiteConfig | undefined> {
    return Array.from(this.siteConfigs.values())[0];
  }

  async createSiteConfig(insertConfig: InsertSiteConfig): Promise<SiteConfig> {
    const id = randomUUID();
    const config: SiteConfig = { 
      ...insertConfig, 
      id,
      version: insertConfig.version || '1.0.0',
      lastUpdated: new Date(),
    };
    this.siteConfigs.set(id, config);
    return config;
  }

  async updateSiteConfig(id: string, updates: Partial<SiteConfig>): Promise<SiteConfig | undefined> {
    const config = this.siteConfigs.get(id);
    if (!config) return undefined;
    const updatedConfig = { ...config, ...updates, lastUpdated: new Date() };
    this.siteConfigs.set(id, updatedConfig);
    return updatedConfig;
  }

  // Testimonials
  async getAllTestimonials(): Promise<Testimonial[]> {
    return Array.from(this.testimonials.values());
  }

  async getTestimonial(id: string): Promise<Testimonial | undefined> {
    return this.testimonials.get(id);
  }

  async createTestimonial(insertTestimonial: InsertTestimonial): Promise<Testimonial> {
    const id = randomUUID();
    const testimonial: Testimonial = { 
      ...insertTestimonial, 
      id,
      createdAt: new Date(),
    };
    this.testimonials.set(id, testimonial);
    return testimonial;
  }

  async updateTestimonial(id: string, updates: Partial<Testimonial>): Promise<Testimonial | undefined> {
    const testimonial = this.testimonials.get(id);
    if (!testimonial) return undefined;
    const updatedTestimonial = { ...testimonial, ...updates };
    this.testimonials.set(id, updatedTestimonial);
    return updatedTestimonial;
  }

  async deleteTestimonial(id: string): Promise<boolean> {
    return this.testimonials.delete(id);
  }

  // FAQ Categories
  async getAllFaqCategories(): Promise<FaqCategory[]> {
    return Array.from(this.faqCategories.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getFaqCategory(id: string): Promise<FaqCategory | undefined> {
    return this.faqCategories.get(id);
  }

  async createFaqCategory(insertCategory: InsertFaqCategory): Promise<FaqCategory> {
    const id = randomUUID();
    const category: FaqCategory = { ...insertCategory, id };
    this.faqCategories.set(id, category);
    return category;
  }

  async updateFaqCategory(id: string, updates: Partial<FaqCategory>): Promise<FaqCategory | undefined> {
    const category = this.faqCategories.get(id);
    if (!category) return undefined;
    const updatedCategory = { ...category, ...updates };
    this.faqCategories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteFaqCategory(id: string): Promise<boolean> {
    return this.faqCategories.delete(id);
  }

  // FAQs
  async getAllFaqs(): Promise<Faq[]> {
    return Array.from(this.faqs.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getFaq(id: string): Promise<Faq | undefined> {
    return this.faqs.get(id);
  }

  async getFaqsByCategory(categoryId: string): Promise<Faq[]> {
    return Array.from(this.faqs.values()).filter(faq => faq.categoryId === categoryId);
  }

  async createFaq(insertFaq: InsertFaq): Promise<Faq> {
    const id = randomUUID();
    const faq: Faq = { ...insertFaq, id };
    this.faqs.set(id, faq);
    return faq;
  }

  async updateFaq(id: string, updates: Partial<Faq>): Promise<Faq | undefined> {
    const faq = this.faqs.get(id);
    if (!faq) return undefined;
    const updatedFaq = { ...faq, ...updates };
    this.faqs.set(id, updatedFaq);
    return updatedFaq;
  }

  async deleteFaq(id: string): Promise<boolean> {
    return this.faqs.delete(id);
  }

  // Contact Messages
  async getAllContactMessages(): Promise<ContactMessage[]> {
    return Array.from(this.contactMessages.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getContactMessage(id: string): Promise<ContactMessage | undefined> {
    return this.contactMessages.get(id);
  }

  async createContactMessage(insertMessage: InsertContactMessage): Promise<ContactMessage> {
    const id = randomUUID();
    const message: ContactMessage = { 
      ...insertMessage, 
      id,
      createdAt: new Date(),
    };
    this.contactMessages.set(id, message);
    return message;
  }

  async updateContactMessage(id: string, updates: Partial<ContactMessage>): Promise<ContactMessage | undefined> {
    const message = this.contactMessages.get(id);
    if (!message) return undefined;
    const updatedMessage = { ...message, ...updates };
    this.contactMessages.set(id, updatedMessage);
    return updatedMessage;
  }

  async deleteContactMessage(id: string): Promise<boolean> {
    return this.contactMessages.delete(id);
  }

  // Contact Info
  async getContactInfo(): Promise<ContactInfo | undefined> {
    return Array.from(this.contactInfos.values())[0];
  }

  async createContactInfo(insertInfo: InsertContactInfo): Promise<ContactInfo> {
    const id = randomUUID();
    const info: ContactInfo = { ...insertInfo, id };
    this.contactInfos.set(id, info);
    return info;
  }

  async updateContactInfo(id: string, updates: Partial<ContactInfo>): Promise<ContactInfo | undefined> {
    const info = this.contactInfos.get(id);
    if (!info) return undefined;
    const updatedInfo = { ...info, ...updates };
    this.contactInfos.set(id, updatedInfo);
    return updatedInfo;
  }

  // Product Categories
  async getAllProductCategories(): Promise<ProductCategory[]> {
    return Array.from(this.productCategories.values());
  }

  async getProductCategory(id: string): Promise<ProductCategory | undefined> {
    return this.productCategories.get(id);
  }

  async createProductCategory(insertCategory: InsertProductCategory): Promise<ProductCategory> {
    const id = randomUUID();
    const category: ProductCategory = { ...insertCategory, id };
    this.productCategories.set(id, category);
    return category;
  }

  async updateProductCategory(id: string, updates: Partial<ProductCategory>): Promise<ProductCategory | undefined> {
    const category = this.productCategories.get(id);
    if (!category) return undefined;
    const updatedCategory = { ...category, ...updates };
    this.productCategories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteProductCategory(id: string): Promise<boolean> {
    return this.productCategories.delete(id);
  }

  // Products
  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(product => product.categoryId === categoryId);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Orders
  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrdersByUser(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.userId === userId);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = { 
      ...insertOrder, 
      id,
      createdAt: new Date(),
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updatedOrder = { ...order, ...updates };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Reservations
  async getAllReservations(): Promise<Reservation[]> {
    return Array.from(this.reservations.values()).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  async getReservation(id: string): Promise<Reservation | undefined> {
    return this.reservations.get(id);
  }

  async getReservationsByUser(userId: string): Promise<Reservation[]> {
    return Array.from(this.reservations.values()).filter(reservation => reservation.userId === userId);
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const id = randomUUID();
    const reservation: Reservation = { 
      ...insertReservation, 
      id,
      createdAt: new Date(),
    };
    this.reservations.set(id, reservation);
    return reservation;
  }

  async updateReservation(id: string, updates: Partial<Reservation>): Promise<Reservation | undefined> {
    const reservation = this.reservations.get(id);
    if (!reservation) return undefined;
    const updatedReservation = { ...reservation, ...updates };
    this.reservations.set(id, updatedReservation);
    return updatedReservation;
  }

  async deleteReservation(id: string): Promise<boolean> {
    return this.reservations.delete(id);
  }

  // Sections
  async getAllSections(): Promise<Section[]> {
    return Array.from(this.sections.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async getSection(id: string): Promise<Section | undefined> {
    return this.sections.get(id);
  }

  async createSection(insertSection: InsertSection): Promise<Section> {
    const id = randomUUID();
    const section: Section = { ...insertSection, id };
    this.sections.set(id, section);
    return section;
  }

  async updateSection(id: string, updates: Partial<Section>): Promise<Section | undefined> {
    const section = this.sections.get(id);
    if (!section) return undefined;
    const updatedSection = { ...section, ...updates };
    this.sections.set(id, updatedSection);
    return updatedSection;
  }

  async deleteSection(id: string): Promise<boolean> {
    return this.sections.delete(id);
  }

  // Blog posts
  async getAllBlogPosts(): Promise<BlogPost[]> {
    return Array.from(this.blogPosts.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    return this.blogPosts.get(id);
  }

  async createBlogPost(insertPost: InsertBlogPost): Promise<BlogPost> {
    const id = randomUUID();
    const now = new Date();
    const post: BlogPost = { 
      ...insertPost, 
      id,
      createdAt: now,
      updatedAt: now
    };
    this.blogPosts.set(id, post);
    return post;
  }

  async updateBlogPost(id: string, updates: Partial<BlogPost>): Promise<BlogPost | undefined> {
    const post = this.blogPosts.get(id);
    if (!post) return undefined;
    const updatedPost = { ...post, ...updates, updatedAt: new Date() };
    this.blogPosts.set(id, updatedPost);
    return updatedPost;
  }

  async deleteBlogPost(id: string): Promise<boolean> {
    return this.blogPosts.delete(id);
  }
}

export const storage = new MemStorage();
