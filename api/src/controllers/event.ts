import * as EventService from "../services/event";
import { handle } from "./handle";

export const register = handle((req) => EventService.register(req.body), () => 201);
export const getSummary = handle((req) =>
  EventService.getSummary(req.query.from as string | undefined, req.query.to as string | undefined),
);
