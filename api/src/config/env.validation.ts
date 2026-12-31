import Joi from "joi";

export const envValidationSchema = Joi.object({
  DATABASE_URL: Joi.string().uri().required(),

  PORT: Joi.number().port().default(3000),

  JWT_SECRET_KEY: Joi.string().hex().length(64).required(),

  // Endereço que aparece nos links públicos
  PUBLIC_URL: Joi.string()
    .uri({ scheme: ["http", "https"] })
    .required(),

  MAX_UPLOAD_MB: Joi.number().integer().min(1).max(1024).default(100),

  USER_NAME: Joi.string().trim().min(1).required(),

  USER_EMAIL: Joi.string().trim().lowercase().email().required(),

  USER_PASSWORD: Joi.string().trim().min(6).required(),
});
