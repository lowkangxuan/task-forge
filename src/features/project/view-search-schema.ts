import type { Priority } from "@/db/schema";
import * as z from "zod";

export const ViewSearchSchema = z.object({
    priorities: z.array(z.custom<Priority>()).optional(),
    labels: z.array(z.string()).optional(),
});