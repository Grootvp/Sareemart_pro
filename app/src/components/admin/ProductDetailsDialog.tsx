
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { getAdminProduct, updateAdminProduct, deleteAdminProduct } from "@/lib/services/adminService";
import { formatCurrency } from "@/lib/utils";
import {
    Building2,
    Tag,
    Eye,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Star,
    Truck,
    Shield,
    RotateCcw,
    Activity,
    ShoppingBag,
    BarChart3,
    Trash2
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProductDetailsDialogProps {
    productId: string | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: () => void;
}

export function ProductDetailsDialog({
    productId,
    isOpen,
    onClose,
    onUpdate
}: ProductDetailsDialogProps) {
    const [product, setProduct] = useState<any>(null);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        if (isOpen && productId) {
            loadProduct();
            setSelectedImageIndex(0);
        } else {
            setProduct(null);
            setStats(null);
        }
    }, [isOpen, productId]);

    const loadProduct = async () => {
        if (!productId) return;
        setLoading(true);
        try {
            const res = await getAdminProduct(productId);
            if (res.success) {
                setProduct(res.data.product);
                setStats(res.data.stats);
            }
        } catch (error) {
            console.error("Failed to load product details:", error);
            toast.error("Failed to load product details");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (status: string) => {
        if (!productId) return;
        try {
            await updateAdminProduct(productId, { status });
            toast.success(`Product marked as ${status}`);
            loadProduct();
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Failed to update status:", error);
            toast.error("Failed to update status");
        }
    };

    const handleDelete = async () => {
        if (!productId) return;
        if (!confirm("Are you sure you want to delete this product? This action cannot be undone.")) return;
        try {
            await deleteAdminProduct(productId);
            toast.success("Product deleted successfully");
            onClose();
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Failed to delete product:", error);
            toast.error("Failed to delete product");
        }
    };

    if (!isOpen && !product) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-[calc(100vw-2rem)] w-full h-[95vh] sm:max-w-[1400px] p-0 gap-0 overflow-hidden bg-white/95 backdrop-blur-xl rounded-[24px] border-none shadow-2xl flex flex-col">
                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 pointer-events-none rounded-[24px]" />

                {/* Header */}
                <DialogHeader className="p-6 pb-2 border-b shrink-0 z-10 flex flex-row items-center justify-between">
                    <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                        Product Details
                        {product && (
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className={cn(
                                    "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(0,0,0,0.1)]",
                                    product.status === "active" ? "bg-gradient-to-r from-emerald-400 to-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]" :
                                        product.status === "pending" ? "bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]" :
                                            "bg-gradient-to-r from-gray-400 to-gray-500 text-white"
                                )}
                            >
                                <span className="flex items-center gap-1.5">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                                    </span>
                                    {product.status}
                                </span>
                            </motion.div>
                        )}
                    </DialogTitle>
                    {product && (
                        <div className="flex gap-2">
                            {product.status !== 'deleted' && (
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Button variant="outline" className="rounded-full border-primary/20 hover:bg-primary/5 hover:text-primary">
                                        <Eye className="w-4 h-4 mr-2" /> View on Site
                                    </Button>
                                </motion.div>
                            )}
                        </div>
                    )}
                </DialogHeader>

                {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
                        <p className="mt-4 text-muted-foreground animate-pulse">Loading product details...</p>
                    </div>
                ) : product ? (
                    <div className="flex-1 overflow-hidden flex flex-col md:flex-row relative z-10">
                        {/* Left Column: Images - Fixed Height/Scrollable if needed */}
                        <div className="w-full md:w-[45%] lg:w-[40%] bg-muted/20 p-6 flex flex-col gap-4 overflow-y-auto border-r h-full">
                            <motion.div
                                layoutId={`product-image-${product._id}`}
                                className="aspect-[4/5] w-full rounded-[20px] overflow-hidden bg-white shadow-sm border border-black/5 relative group cursor-zoom-in"
                            >
                                <img
                                    src={product.images?.[selectedImageIndex]?.url || "/placeholder-product.jpg"}
                                    alt={product.name}
                                    className="w-full h-full object-contain p-4 transition-transform duration-700 ease-out group-hover:scale-110"
                                />
                                {product.isTrending && (
                                    <Badge className="absolute top-4 left-4 bg-rose-500 shadow-lg z-10 animate-pulse">Trending</Badge>
                                )}
                            </motion.div>

                            <div className="grid grid-cols-5 gap-3">
                                {product.images?.map((img: any, idx: number) => (
                                    <motion.button
                                        key={idx}
                                        whileHover={{ y: -2 }}
                                        onClick={() => setSelectedImageIndex(idx)}
                                        className={cn(
                                            "relative aspect-square rounded-xl overflow-hidden border-2 transition-all shadow-sm",
                                            selectedImageIndex === idx
                                                ? "border-primary ring-2 ring-primary/20 scale-95"
                                                : "border-transparent hover:border-primary/30"
                                        )}
                                    >
                                        <img
                                            src={img.url}
                                            alt={`Thumbnail ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </motion.button>
                                ))}
                            </div>

                            {/* Shop Info Card */}
                            <motion.div
                                whileHover={{ y: -4, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)" }}
                                className="mt-auto bg-white p-4 rounded-xl border shadow-sm flex items-center gap-4 transition-all"
                            >
                                <div className="relative">
                                    <Avatar className="h-12 w-12 border-2 border-white shadow-md">
                                        <AvatarImage src={product.shop?.logo} />
                                        <AvatarFallback className="bg-primary/10 text-primary font-bold">{product.shop?.name?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-1 -right-1 bg-green-500 h-4 w-4 rounded-full border-2 border-white" title="Verified Seller" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-900">{product.shop?.name || "Unknown Shop"}</h4>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                        <div className="flex items-center text-amber-500 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                                            <Star className="w-3 h-3 fill-current mr-1" />
                                            {typeof product.shop?.rating === 'object' ? product.shop?.rating?.average : product.shop?.rating || "4.5"}
                                        </div>
                                        <span>•</span>
                                        <span>{product.shop?.totalSales || 0} sales</span>
                                    </div>
                                </div>
                                <Button size="sm" variant="ghost" className="text-primary hover:bg-primary/5 hover:text-primary">
                                    View
                                </Button>
                            </motion.div>
                        </div>

                        {/* Right Column: Details - Scrollable */}
                        <div className="flex-1 flex flex-col h-full overflow-hidden bg-white/50">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col h-full">
                                <div className="px-6 pt-6 pb-2 border-b bg-white/40 backdrop-blur-md sticky top-0 z-20">
                                    <div className="mb-6">
                                        <div className="flex justify-between items-start">
                                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{product.name}</h1>
                                            <div className="text-right">
                                                <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600">
                                                    {formatCurrency(product.basePrice || 0)}
                                                </div>
                                                {product.compareAtPrice > product.basePrice && (
                                                    <div className="text-sm text-muted-foreground line-through opacity-70">
                                                        {formatCurrency(product.compareAtPrice)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-md">
                                                <Tag className="w-3.5 h-3.5" />
                                                {product.category?.name}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5" />
                                                Added {new Date(product.createdAt).toLocaleDateString()}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Eye className="w-3.5 h-3.5" />
                                                {product.viewCount} views
                                            </span>
                                        </div>
                                    </div>

                                    <TabsList className="bg-transparent border-b w-full justify-start h-auto p-0 rounded-none gap-6">
                                        {['Overview', 'Analytics', 'Details'].map((tab) => (
                                            <TabsTrigger
                                                key={tab}
                                                value={tab.toLowerCase()}
                                                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary px-2 py-3 font-medium transition-all hover:text-primary/80"
                                            >
                                                {tab}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </div>

                                <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={activeTab}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <TabsContent value="overview" className="mt-0 space-y-8 outline-none">
                                                {/* KPI Cards */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    <motion.div whileHover={{ y: -5 }} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100 shadow-sm">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div className="p-2 bg-white rounded-lg shadow-sm text-blue-600">
                                                                <ShoppingBag className="w-5 h-5" />
                                                            </div>
                                                            <Badge variant="outline" className="bg-white/50 text-blue-700 border-blue-200">Stock</Badge>
                                                        </div>
                                                        <div className="text-3xl font-bold text-gray-900">{product.inventory?.available || 0}</div>
                                                        <div className="text-xs font-medium text-blue-600/80 mt-1">Available Units</div>
                                                        <div className="w-full bg-blue-200/50 h-1.5 rounded-full mt-3 overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${Math.min(((product.inventory?.available || 0) / 100) * 100, 100)}%` }}
                                                                className="bg-blue-500 h-full rounded-full"
                                                            />
                                                        </div>
                                                    </motion.div>

                                                    <motion.div whileHover={{ y: -5 }} className="bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-100 shadow-sm">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div className="p-2 bg-white rounded-lg shadow-sm text-emerald-600">
                                                                <BarChart3 className="w-5 h-5" />
                                                            </div>
                                                            <Badge variant="outline" className="bg-white/50 text-emerald-700 border-emerald-200">Revenue</Badge>
                                                        </div>
                                                        <div className="text-3xl font-bold text-gray-900">{formatCurrency(stats?.revenue || 0)}</div>
                                                        <div className="text-xs font-medium text-emerald-600/80 mt-1">From {stats?.orders || 0} orders</div>
                                                        <div className="w-full bg-emerald-200/50 h-1.5 rounded-full mt-3 overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: '75%' }} // Mock percentage
                                                                className="bg-emerald-500 h-full rounded-full"
                                                            />
                                                        </div>
                                                    </motion.div>
                                                </div>

                                                <div className="space-y-4">
                                                    <h3 className="font-semibold text-lg flex items-center gap-2">
                                                        About this Product
                                                    </h3>
                                                    <p className="text-muted-foreground leading-relaxed text-sm bg-white p-4 rounded-xl border shadow-sm">
                                                        {product.description || "No description provided."}
                                                    </p>
                                                </div>
                                            </TabsContent>

                                            <TabsContent value="analytics" className="mt-0 outline-none">
                                                <div className="bg-white p-8 rounded-2xl border border-dashed flex flex-col items-center justify-center text-center space-y-4 min-h-[300px]">
                                                    <div className="bg-orange-50 p-4 rounded-full">
                                                        <Activity className="w-8 h-8 text-orange-500" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-lg font-semibold">Performance Analytics</h3>
                                                        <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-2">
                                                            Detailed sales charts, conversion rates, and visitor demographics will appear here.
                                                        </p>
                                                    </div>
                                                    <Button variant="outline" className="mt-4">View Full Report</Button>
                                                </div>
                                            </TabsContent>

                                            <TabsContent value="details" className="mt-0 outline-none">
                                                <div className="grid grid-cols-2 gap-6">
                                                    {product.attributes?.map((attr: any, i: number) => (
                                                        <div key={i} className="bg-white p-4 rounded-xl border shadow-sm">
                                                            <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
                                                                {attr.name}
                                                            </div>
                                                            <div className="font-medium text-gray-900">{attr.value}</div>
                                                        </div>
                                                    ))}
                                                    <div className="bg-white p-4 rounded-xl border shadow-sm">
                                                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">SKU</div>
                                                        <div className="font-medium text-gray-900">{product.sku || 'N/A'}</div>
                                                    </div>
                                                </div>
                                            </TabsContent>
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </Tabs>

                            {/* Sticky Action Footer */}
                            <div className="p-6 border-t bg-white/80 backdrop-blur-md flex justify-between items-center gap-4">
                                <div className="text-xs text-muted-foreground font-medium hidden md:block">
                                    Last updated: {new Date(product.updatedAt).toLocaleString()}
                                </div>
                                <div className="flex gap-3 ml-auto">
                                    {product.status !== "deleted" && (
                                        <Button
                                            size="lg"
                                            variant="destructive"
                                            onClick={handleDelete}
                                            className="shadow-lg shadow-red-500/20 hover:shadow-red-500/30 transition-all rounded-xl flex-1 md:flex-none"
                                        >
                                            <Trash2 className="w-5 h-5 mr-2" /> Delete
                                        </Button>
                                    )}
                                    {product.status === "pending" ? (
                                        <>
                                            <Button
                                                size="lg"
                                                variant="destructive"
                                                onClick={() => handleStatusUpdate("rejected")}
                                                className="shadow-lg shadow-red-500/20 hover:shadow-red-500/30 transition-all rounded-xl flex-1 md:flex-none"
                                            >
                                                <XCircle className="w-5 h-5 mr-2" /> Reject
                                            </Button>
                                            <Button
                                                size="lg"
                                                onClick={() => handleStatusUpdate("active")}
                                                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all rounded-xl flex-1 md:flex-none"
                                            >
                                                <CheckCircle className="w-5 h-5 mr-2" /> Approve Product
                                            </Button>
                                        </>
                                    ) : product.status === "active" ? (
                                        <Button
                                            size="lg"
                                            variant="destructive"
                                            onClick={() => handleStatusUpdate("inactive")}
                                            className="shadow-lg shadow-red-500/20 rounded-xl flex-1 md:flex-none"
                                        >
                                            <AlertTriangle className="w-5 h-5 mr-2" /> Deactivate
                                        </Button>
                                    ) : (
                                        <Button
                                            size="lg"
                                            onClick={() => handleStatusUpdate("active")}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20 rounded-xl flex-1 md:flex-none"
                                        >
                                            <CheckCircle className="w-5 h-5 mr-2" /> Activate
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20">Product not found</div>
                )}
            </DialogContent>
        </Dialog>
    );
}
