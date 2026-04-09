import { Router, Request, Response, NextFunction } from "express";
import { DoctorRepository } from "./doctor.repository";
import {
  CreateDoctorSchema,
  UpdateDoctorSchema,
  SearchDoctorSchema,
} from "./doctor.model";
import { pool } from "../db/pool";

export const doctorRouter = Router();
const repo = new DoctorRepository(pool);

// GET /doctors — list with filters
doctorRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const params = SearchDoctorSchema.parse(req.query);
    const result = await repo.findAll(params);
    res.json({
      data: result.data,
      total: result.total,
      limit: params.limit,
      offset: params.offset,
    });
  } catch (err) {
    next(err);
  }
});

// POST /doctors/search — full-text search
doctorRouter.post("/search", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const params = SearchDoctorSchema.parse({ ...req.body, ...req.query });
    const result = await repo.findAll(params);
    res.json({
      data: result.data,
      total: result.total,
      limit: params.limit,
      offset: params.offset,
    });
  } catch (err) {
    next(err);
  }
});

// GET /doctors/:id — full profile
doctorRouter.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doctor = await repo.findById(req.params.id);
    if (!doctor) {
      res.status(404).json({ error: "Doctor not found" });
      return;
    }
    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

// POST /doctors — create (admin)
doctorRouter.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = CreateDoctorSchema.parse(req.body);
    const doctor = await repo.create(data);
    res.status(201).json(doctor);
  } catch (err) {
    next(err);
  }
});

// PATCH /doctors/:id — update (admin)
doctorRouter.patch("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = UpdateDoctorSchema.parse(req.body);
    const doctor = await repo.update(req.params.id, data);
    if (!doctor) {
      res.status(404).json({ error: "Doctor not found" });
      return;
    }
    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

// DELETE /doctors/:id — delete (admin)
doctorRouter.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await repo.delete(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: "Doctor not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
