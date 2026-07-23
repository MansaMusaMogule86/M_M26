import { describe, it, expect } from 'vitest';
import { permissionMatrix, checkPermission } from './auth';

describe('permissionMatrix', () => {
  it('platform_owner has all permissions', () => {
    const perms = permissionMatrix.platform_owner;
    expect(perms.canRead).toBe(true);
    expect(perms.canCreate).toBe(true);
    expect(perms.canUpdate).toBe(true);
    expect(perms.canDelete).toBe(true);
    expect(perms.canApprove).toBe(true);
    expect(perms.canExecute).toBe(true);
    expect(perms.canInvite).toBe(true);
  });

  it('viewer has only read permission', () => {
    const perms = permissionMatrix.viewer;
    expect(perms.canRead).toBe(true);
    expect(perms.canCreate).toBe(false);
    expect(perms.canUpdate).toBe(false);
    expect(perms.canDelete).toBe(false);
    expect(perms.canApprove).toBe(false);
    expect(perms.canExecute).toBe(false);
    expect(perms.canInvite).toBe(false);
  });

  it('approver can read and approve only', () => {
    const perms = permissionMatrix.approver;
    expect(perms.canRead).toBe(true);
    expect(perms.canCreate).toBe(false);
    expect(perms.canApprove).toBe(true);
    expect(perms.canExecute).toBe(false);
  });

  it('member can read and create but not delete/approve/execute', () => {
    const perms = permissionMatrix.member;
    expect(perms.canRead).toBe(true);
    expect(perms.canCreate).toBe(true);
    expect(perms.canUpdate).toBe(false);
    expect(perms.canDelete).toBe(false);
    expect(perms.canApprove).toBe(false);
    expect(perms.canExecute).toBe(false);
  });

  it('operator can read, create, update, and execute but not delete/approve/invite', () => {
    const perms = permissionMatrix.operator;
    expect(perms.canRead).toBe(true);
    expect(perms.canCreate).toBe(true);
    expect(perms.canUpdate).toBe(true);
    expect(perms.canExecute).toBe(true);
    expect(perms.canDelete).toBe(false);
    expect(perms.canApprove).toBe(false);
    expect(perms.canInvite).toBe(false);
  });
});

describe('checkPermission', () => {
  it('returns true when role has permission', () => {
    expect(checkPermission('admin', 'canRead')).toBe(true);
    expect(checkPermission('admin', 'canDelete')).toBe(true);
    expect(checkPermission('viewer', 'canRead')).toBe(true);
  });

  it('returns false when role lacks permission', () => {
    expect(checkPermission('viewer', 'canDelete')).toBe(false);
    expect(checkPermission('member', 'canApprove')).toBe(false);
    expect(checkPermission('approver', 'canExecute')).toBe(false);
  });

  it('returns false for undefined role', () => {
    expect(checkPermission(undefined, 'canRead')).toBe(false);
  });

  it('returns false for invalid role', () => {
    expect(checkPermission('invalid_role', 'canRead')).toBe(false);
  });
});
