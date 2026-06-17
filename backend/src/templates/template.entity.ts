import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../auth/user.entity';

@Entity('templates')
export class Template {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  header: string;

  @Column('text')
  body: string;

  @Column({ nullable: true })
  footer: string;

  @Column({ type: 'text', nullable: true })
  buttons: string;

  @Column({ type: 'text', nullable: true })
  variables: string;

  @Column({ default: 'active' })
  status: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
