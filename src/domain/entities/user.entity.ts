import type {Role} from "../../../generated/prisma/enums";
import {Entity} from "./entity";
import {toDateTime} from "../../shared/utils/date.util";

export interface UserProps {
    name: string;
    email: string;
    email_verified_at?: Date | null;
    password: string;
    avatar?: string | null;
    phone?: string | null;
    is_active: boolean;
    last_login_at?: Date | null;
    role: Role;
    created_at?: Date;
    updated_at?: Date;
    deleted_at?: Date | null;
}

export class User extends Entity<UserProps> {

    constructor(props: UserProps, id?: string) {
        super(props, id);
    }

    static create(props: UserProps, id?: string) {
        return new User(props, id);
    }

    get name(): string {
        return this.props.name;
    }

    get email(): string {
        return this.props.email;
    }

    get email_verified_at(): string | null {
        return this.props.email_verified_at ? toDateTime(this.props.email_verified_at!) : null;
    }

    get password(): string {
        return this.props.password;
    }

    get avatar(): string | null {
        return this.props.avatar ?? null;
    }

    get phone(): string | null {
        return this.props.phone ?? null;
    }

    get is_active(): boolean {
        return this.props.is_active;
    }

    get last_login_at(): Date | null {
        return this.props.last_login_at ?? null;
    }

    get role(): Role {
        return this.props.role;
    }

    get created_at(): string {
        return toDateTime(this.props.created_at!);
    }

    get updated_at(): string {
        return toDateTime(this.props.updated_at!);
    }

    get deleted_at(): string | null {
        return this.props.deleted_at ? toDateTime(this.props.deleted_at) : null;
    }

    set name(name: string) {
        this.props.name = name;
    }

    set email(email: string) {
        this.props.email = email;
    }

    set email_verified_at(email_verified_at: Date) {
        this.props.email_verified_at = email_verified_at;
    }

    set password(password: string) {
        this.props.password = password;
    }

    set avatar(avatar: string | null) {
        this.props.avatar = avatar;
    }

    set phone(phone: string | null) {
        this.props.phone = phone;
    }

    set is_active(is_active: boolean) {
        this.props.is_active = is_active;
    }

    set last_login_at(last_login_at: Date | null) {
        this.props.last_login_at = last_login_at;
    }

    set role(role: Role) {
        this.props.role = role;
    }

    set updated_at(updated_at: Date | null) {
        if (updated_at) this.props.updated_at = updated_at;
        this.props.updated_at = new Date();
    }

    set deleted_at(deleted_at: Date | null) {
        this.props.deleted_at = deleted_at;
    }
}