import { Router } from "express";
import { addContact } from "../../controllers/public/general.controller";
import { validate } from "../../middleware/validate.middleware";
import { contactSchema } from "../../validators/general.validator";

const router = Router();

router.post("/contact", validate(contactSchema), addContact);

export default router;
