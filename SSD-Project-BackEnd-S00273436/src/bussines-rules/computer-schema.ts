import * as z from "zod";

const ComputerSchema = z .object({
    name: z.string().min(1).max(100, "Name must be between 1 and 100 characters long"),
    description: z.string().min(1).max(1000, "Description must be between 1 and 1000 characters long"),
    category: z.string().or(z.enum(["Gaming computer", "Office computer", "Personal computer"])),
    price: z.number().min(0, "Price must be a positive number"),
    stock: z.number().min(0, "Stock must be a non-negative integer"),
    imageUrl: z.array(z.url()),
    rating: z.number().min(0).max(5, "Rating must be between 0 and 5"),
    cpu: z.string().min(1).max(50, "CPU must be between 1 and 50 characters long"),
    gpu: z.string().min(1).max(100, "GPU must be between 1 and 100 characters long"),
    ram: z.string().min(1).max(50, "RAM must be between 1 and 50 characters long"),
    storage: z.string().min(1).max(50, "Storage must be between 1 and 50 characters long"),
    os: z.string().or(z.enum(["Windows", "Linux", "macOS"])),
    weight: z.string().min(1).max(20, "Weight must be between 1 and 20 characters long"),
    dimensions: z.string().min(1).max(50, "Dimensions must be between 1 and 50 characters long"),
});

export { ComputerSchema };