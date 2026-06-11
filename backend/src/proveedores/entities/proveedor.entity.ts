import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export enum TipoPersona {
  FISICA = 'fisica',
  MORAL = 'moral',
}

@Entity('proveedores')
export class Proveedor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: TipoPersona })
  tipoPersona: TipoPersona;

  @Column()
  nombreOrazonSocial: string;

  @Column({ unique: true })
  rfc: string;

  @Column({ nullable: true })
  representanteLegal?: string;

  @Column()
  email: string;

  @Column()
  telefono: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
