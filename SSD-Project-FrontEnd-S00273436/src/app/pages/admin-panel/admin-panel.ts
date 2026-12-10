import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { map, shareReplay } from 'rxjs';
import { UserInterface } from '../../data/interfaces/user-interface';
import { UserService } from '../../data/services/user-service';

type UserRow = UserInterface & { _id?: string };

@Component({
    selector: 'app-admin-panel',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatMenuModule,
        MatSnackBarModule,
    ],
    templateUrl: './admin-panel.html',
    styleUrl: './admin-panel.scss',
})

export class AdminPanel {
    private readonly userService = inject(UserService);
    private readonly fb = inject(FormBuilder);
    private readonly snackBar = inject(MatSnackBar);

    readonly users$ = this.userService.getUsers().pipe(shareReplay(1));
    readonly totalUsers$ = this.users$.pipe(map((users) => users.length));
    readonly adminsCount$ = this.users$.pipe(
        map((users) => users.filter((user) => (user.role ?? '').toLowerCase() === 'admin').length)
    );
    readonly suspendedCount$ = this.users$.pipe(
        map((users) => users.filter((user) => !!user.suspended).length)
    );
    readonly activeCount$ = this.users$.pipe(
        map((users) => users.filter((user) => !user.suspended).length)
    );

    showAddUserForm = false;
    selectedUser: UserRow | null = null;
    editingUserId: string | null = null;
    changingRole = false;

    readonly addUserForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
    });

    readonly editUserForm = this.fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        role: ['user', Validators.required],
        suspended: [false],
    });

    toggleAddUserForm(): void {
        this.showAddUserForm = !this.showAddUserForm;
        if (!this.showAddUserForm) {
            this.addUserForm.reset();
        }
    }

    addUser(): void {
        if (this.addUserForm.invalid) {
            this.addUserForm.markAllAsTouched();
            return;
        }

        const email = this.addUserForm.controls.email.value ?? '';
        const password = this.addUserForm.controls.password.value ?? '';

        this.userService.createUser({
            email,
            password,
            name: this.getNameFromEmail(email),
            role: 'user',
            suspended: false,
        }).subscribe({
            next: () => {
                this.addUserForm.reset();
                this.showAddUserForm = false;
                this.snackBar.open('User added successfully.', 'Close', { duration: 2500 });
            },
            error: () => {
                this.snackBar.open('Failed to add user.', 'Close', { duration: 3000 });
            },
        });
    }

    setSelectedUser(user: UserRow): void {
        this.selectedUser = user;
    }

    startEdit(user: UserRow): void {
        const userId = this.getUserId(user);
        if (!userId) {
            this.snackBar.open('User id is missing, cannot update.', 'Close', { duration: 3000 });
            return;
        }

        this.editingUserId = userId;
        this.editUserForm.patchValue({
            name: user.name ?? '',
            email: user.email ?? '',
            role: user.role ?? 'user',
            suspended: this.isSuspended(user),
        });
    }

    cancelEdit(): void {
        this.editingUserId = null;
        this.editUserForm.reset({
            role: 'user',
            suspended: false,
        });
    }

    saveEdit(user: UserRow): void {
        const userId = this.getUserId(user);
        if (!userId) {
            this.snackBar.open('User id is missing, cannot save.', 'Close', { duration: 3000 });
            return;
        }

        if (this.editUserForm.invalid) {
            this.editUserForm.markAllAsTouched();
            return;
        }

        this.userService.updateUser(userId, {
            name: this.editUserForm.controls.name.value ?? '',
            email: this.editUserForm.controls.email.value ?? '',
            role: this.editUserForm.controls.role.value ?? 'user',
            suspended: this.editUserForm.controls.suspended.value ?? false,
        }).subscribe({
            next: () => {
                this.cancelEdit();
                this.snackBar.open('User updated successfully.', 'Close', { duration: 2500 });
            },
            error: () => {
                this.snackBar.open('Failed to update user.', 'Close', { duration: 3000 });
            },
        });
    }

    removeUser(user: UserRow): void {
        const userId = this.getUserId(user);
        if (!userId) {
            this.snackBar.open('User id is missing, cannot remove.', 'Close', { duration: 3000 });
            return;
        }

        this.userService.deleteUser(userId).subscribe({
            next: () => {
                if (this.editingUserId === userId) {
                    this.cancelEdit();
                }
                this.snackBar.open('User removed successfully.', 'Close', { duration: 2500 });
            },
            error: () => {
                this.snackBar.open('Failed to remove user.', 'Close', { duration: 3000 });
            },
        });
    }

    changeRole(role: 'admin' | 'user'): void {
        if (!this.selectedUser) {
            this.snackBar.open('Select a user first.', 'Close', { duration: 2500 });
            return;
        }

        const email = this.selectedUser.email?.trim().toLowerCase();
        if (!email) {
            this.snackBar.open('User email is missing, cannot change role.', 'Close', { duration: 3000 });
            return;
        }

        if ((this.selectedUser.role ?? 'user').toLowerCase() === role) {
            this.snackBar.open(`User already has ${role} role.`, 'Close', { duration: 2500 });
            return;
        }

        this.changingRole = true;
        this.userService.changeUserRole(email, role).subscribe({
            next: () => {
                this.changingRole = false;
                this.snackBar.open('Role updated successfully.', 'Close', { duration: 2500 });
            },
            error: (err) => {
                this.changingRole = false;
                const status = err?.status;
                if (status === 401) {
                    this.snackBar.open('Unauthorized. Please login again.', 'Close', { duration: 3000 });
                    return;
                }
                if (status === 403) {
                    this.snackBar.open('Only admins can change roles.', 'Close', { duration: 3000 });
                    return;
                }
                if (status === 404) {
                    this.snackBar.open('User not found.', 'Close', { duration: 3000 });
                    return;
                }
                if (status === 400) {
                    this.snackBar.open('Invalid role change request.', 'Close', { duration: 3000 });
                    return;
                }
                this.snackBar.open('Failed to change role.', 'Close', { duration: 3000 });
            },
        });
    }

    suspendNotImplemented(): void {
        this.snackBar.open('Suspend or unsuspend is not implemented yet.', 'Close', { duration: 2500 });
    }

    isEditing(user: UserRow): boolean {
        return this.editingUserId === this.getUserId(user);
    }

    trackByUser(index: number, user: UserRow): string {
        return this.getUserId(user) ?? `${index}`;
    }

    formatLastLogin(user: UserRow): string {
        const rawDate = user.lastLoginAt ?? user.createdAt;
        if (!rawDate) {
            return 'Never';
        }

        const date = new Date(rawDate);
        if (Number.isNaN(date.getTime())) {
            return 'Never';
        }

        return date.toLocaleString();
    }

    getUserInitial(user: UserRow): string {
        const base = user.name?.trim() || user.email?.trim() || 'U';
        return base.charAt(0).toUpperCase();
    }

    isSuspended(user: UserRow): boolean {
        return user.suspended ?? false;
    }

    getSuspendLabel(user: UserRow | null): string {
        if (!user) {
            return 'Suspend/Unsuspend';
        }
        return this.isSuspended(user) ? 'Unsuspend' : 'Suspend';
    }

    private getNameFromEmail(email: string): string {
        const namePart = email.split('@')[0] ?? 'user';
        return namePart.trim() || 'user';
    }

    private getUserId(user: UserRow): string | null {
        return user.id ?? user._id ?? null;
    }
}
