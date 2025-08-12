import { NextRequest } from "next/server";
import { ZodSchema } from "zod";

export async function validateRequest<T>(
  request: NextRequest,
  schema: ZodSchema<T>
) {
  try {
    const body = await request.json();
    const validatedData = schema.safeParse(body);

    if (!validatedData.success) {
      return {
        errors: validatedData.error.flatten().fieldErrors,
        validatedData: null,
      };
    }

    return {
      errors: null,
      validatedData: validatedData.data,
    };
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return {
      errors: { general: ["Invalid request body"] },
      validatedData: null,
    };
  }
}
