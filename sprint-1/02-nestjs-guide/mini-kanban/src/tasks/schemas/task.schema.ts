import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class TaskMongo {
  @Prop({ required: true })
  title: string;

  @Prop({ default: '' })
  description?: string;

  @Prop({ type: String, required: true, enum: ['TODO', 'DOING', 'DONE'] })
  status: 'TODO' | 'DOING' | 'DONE';

  @Prop({ required: true, min: 0 })
  position: number;

  createdAt: Date;
  updatedAt: Date;
}

export type TaskDocument = HydratedDocument<TaskMongo>;

export const TaskSchema = SchemaFactory.createForClass(TaskMongo);
