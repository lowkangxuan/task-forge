import * as z from "zod";
import type { Priority } from "@/db/schema";

export const SortBySchema = z.enum([
    "createdAt",
    "updatedAt",
    "dueDate",
    "priority",
]);

export const ViewSearchSchema = z.object({
    priorities: z.array(z.custom<Priority>()).optional(),
    labels: z.array(z.string()).optional(),
    sortBy: SortBySchema.default("createdAt"),
});
