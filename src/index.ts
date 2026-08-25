import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { AuthController } from './controllers/AuthController';
import { ChatController } from './controllers/ChatController';
import { PaymentController } from './controllers/PaymentController';
import { SocketService } from './services/SocketService';
import { GeminiService } from './services/GeminiService';
import { RazorpayService } from './services/RazorpayService';

dotenv.config();

class App {
  private app: express.Application;
  private httpServer: any;
  private io: SocketIOServer;
  private port: number;

  private socketService!: SocketService;
  private geminiService!: GeminiService;
  private razorpayService!: RazorpayService;

  private authController!: AuthController;
  private chatController!: ChatController;
  private paymentController!: PaymentController;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '5000');
    
    this.httpServer = createServer(this.app);
    this.io = new SocketIOServer(this.httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST']
      }
    });

    this.initializeServices();
    this.initializeControllers();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupSocket();
  }

  private initializeServices(): void {
    this.socketService = new SocketService(this.io);
    this.geminiService = new GeminiService();
    this.razorpayService = new RazorpayService();
  }

  private initializeControllers(): void {
    this.authController = new AuthController();
    this.chatController = new ChatController(this.socketService, this.geminiService);
    this.paymentController = new PaymentController(this.razorpayService, this.socketService);
  }

  private setupMiddleware(): void {
    this.app.use(cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    }));
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private setupRoutes(): void {
    this.app.use('/api/auth', this.authController.getRouter());
    this.app.use('/api/chat', this.chatController.getRouter());
    this.app.use('/api/payment', this.paymentController.getRouter());
    
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', message: 'Server is running' });
    });
  }

  private setupSocket(): void {
    this.socketService.initialize();
  }

  public start(): void {
    this.httpServer.listen(this.port, () => {
      console.log(`Server is running on port ${this.port}`);
    });
  }
}

const app = new App();
app.start();
