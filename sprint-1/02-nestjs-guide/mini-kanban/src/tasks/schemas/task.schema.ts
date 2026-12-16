import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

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

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: 'UserMongo',
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

export type TaskDocument = HydratedDocument<TaskMongo>;

export const TaskSchema = SchemaFactory.createForClass(TaskMongo);

TaskSchema.index({ userId: 1, status: 1, position: 1 });
