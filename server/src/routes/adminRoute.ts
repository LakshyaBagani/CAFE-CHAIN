import { Router, type RequestHandler } from "express";
import multer from "multer";
import { createResto , allResto , addMenu , restoOrderHistory , runAds , getAds , deleteAds, changeMenuStatus , getMenuVersion , changeOrderStatus , editMenu, deleteMenu, deliveredOrdersForDay, getDashboardStats, getRestaurantAnalytics, getAdminAnalytics, resoStatus, getAllUsers, addUserWalletBalance, getUserWalletHistory, getRestoMenu } from "../controller/adminController";

const router = Router();
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// a rejected or oversized file becomes a 400 with a readable message instead of an HTML error page
const uploadMiddleware: RequestHandler = (req, res, next) => {
  upload.single('image')(req, res, (err: unknown) => {
    if (err) return res.status(400).send({ success: false, message: err instanceof Error ? err.message : 'Invalid upload' });
    next();
  });
};


router.post("/createResto", createResto);
router.get("/allResto", allResto);
router.post("/resto/:restoId/addMenu", uploadMiddleware, addMenu);
router.post("/resto/:restoId/orderHistory", restoOrderHistory);
router.post("/resto/:restoId/deliveredOrders", deliveredOrdersForDay);
router.post("/resto/:restoId/runAds", runAds);
router.get("/resto/:restoId/getAds", getAds);
router.delete("/resto/:restoId/deleteAds", deleteAds);
router.post("/changestatus", changeMenuStatus);
router.get("/resto/:restoId/getMenuVersion", getMenuVersion);
router.post("/order/changestatus", changeOrderStatus);
router.post("/resto/:restoId/editMenu", uploadMiddleware, editMenu);
router.get("/resto/:restoId/menu", getRestoMenu);
router.delete("/resto/:restoId/menu/:menuId", deleteMenu);
router.get("/dashboard/stats", getDashboardStats);
router.get("/resto/:restaurantId/analytics", getRestaurantAnalytics);
router.get("/analytics", getAdminAnalytics);
router.post("/resto/:restoId/changeStatus", resoStatus);
router.get("/users", getAllUsers);
router.post("/users/:userId/addWalletBalance", addUserWalletBalance);
router.get("/users/:userId/walletHistory", getUserWalletHistory);

export default router;