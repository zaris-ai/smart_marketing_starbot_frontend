import { DashboardLayout } from '@/components/layouts';
import { Button } from '@/components/ui';
import api from '@/config/api';
import { withAuth } from '@/utils/withAuth';
import { useSession } from 'next-auth/react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';

type AdminUser = {
  _id?: string;
  id?: string;
  username: string;
  createdAt?: string;
  updatedAt?: string;
};

type CreateAdminForm = {
  username: string;
  password: string;
};

type EditAdminForm = {
  username: string;
  password: string;
};

function UsersList() {
  const { data: session } = useSession();

  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const [createError, setCreateError] = useState('');
  const [editError, setEditError] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const [createSuccess, setCreateSuccess] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [deleteSuccess, setDeleteSuccess] = useState('');

  const [selectedAdmin, setSelectedAdmin] = useState<AdminUser | null>(null);

  const [createForm, setCreateForm] = useState<CreateAdminForm>({
    username: '',
    password: '',
  });

  const [editForm, setEditForm] = useState<EditAdminForm>({
    username: '',
    password: '',
  });

  const accessToken = (session as any)?.accessToken;

  const authHeaders = useMemo(() => {
    return accessToken
      ? {
          Authorization: `Bearer ${accessToken}`,
        }
      : {};
  }, [accessToken]);

  const formatDate = (date?: string) => {
    if (!date) return '-';

    return new Date(date).toLocaleString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getErrorMessage = (error: any, fallback: string) => {
    return error?.response?.data?.message || error?.response?.data?.error || fallback;
  };

  const fetchAdmins = useCallback(async () => {
    try {
      setIsLoading(true);
      setListError('');

      const response = await api.get('/users/admins', {
        headers: authHeaders,
      });

      const items =
        response.data?.users ||
        response.data?.admins ||
        response.data?.data ||
        [];

      setAdmins(Array.isArray(items) ? items : []);
    } catch (error: any) {
      setListError(getErrorMessage(error, 'خطا در دریافت لیست کاربران ادمین.'));
      setAdmins([]);
    } finally {
      setIsLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    if (accessToken) {
      fetchAdmins();
    }
  }, [accessToken, fetchAdmins]);

  const openCreateModal = () => {
    setCreateError('');
    setCreateSuccess('');
    setCreateForm({
      username: '',
      password: '',
    });
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    if (isCreateLoading) return;
    setIsCreateModalOpen(false);
  };

  const openEditModal = (admin: AdminUser) => {
    setSelectedAdmin(admin);
    setEditError('');
    setEditSuccess('');
    setEditForm({
      username: admin.username,
      password: '',
    });
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    if (isEditLoading) return;
    setIsEditModalOpen(false);
    setSelectedAdmin(null);
  };

  const openDeleteModal = (admin: AdminUser) => {
    setSelectedAdmin(admin);
    setDeleteError('');
    setDeleteSuccess('');
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (isDeleteLoading) return;
    setIsDeleteModalOpen(false);
    setSelectedAdmin(null);
  };

  const handleCreateAdmin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!createForm.username.trim() || !createForm.password.trim()) {
      setCreateError('نام کاربری و رمز عبور الزامی است.');
      return;
    }

    try {
      setIsCreateLoading(true);
      setCreateError('');
      setCreateSuccess('');

      await api.post(
        '/users/admins',
        {
          username: createForm.username.trim(),
          password: createForm.password,
        },
        {
          headers: authHeaders,
        }
      );

      setCreateSuccess('کاربر ادمین با موفقیت ایجاد شد.');
      await fetchAdmins();

      setCreateForm({
        username: '',
        password: '',
      });

      setTimeout(() => {
        setIsCreateModalOpen(false);
        setCreateSuccess('');
      }, 700);
    } catch (error: any) {
      setCreateError(getErrorMessage(error, 'خطا در ایجاد کاربر ادمین.'));
    } finally {
      setIsCreateLoading(false);
    }
  };

  const handleEditAdmin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedAdmin?._id && !selectedAdmin?.id) {
      setEditError('هیچ کاربری انتخاب نشده است.');
      return;
    }

    if (!editForm.username.trim()) {
      setEditError('نام کاربری الزامی است.');
      return;
    }

    try {
      setIsEditLoading(true);
      setEditError('');
      setEditSuccess('');

      const adminId = selectedAdmin._id || selectedAdmin.id;

      await api.put(
        `/users/admins/${adminId}`,
        {
          username: editForm.username.trim(),
          password: editForm.password.trim() || undefined,
        },
        {
          headers: authHeaders,
        }
      );

      setEditSuccess('اطلاعات کاربر ادمین با موفقیت بروزرسانی شد.');
      await fetchAdmins();

      setTimeout(() => {
        setIsEditModalOpen(false);
        setEditSuccess('');
        setSelectedAdmin(null);
      }, 700);
    } catch (error: any) {
      setEditError(getErrorMessage(error, 'خطا در بروزرسانی کاربر ادمین.'));
    } finally {
      setIsEditLoading(false);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!selectedAdmin?._id && !selectedAdmin?.id) {
      setDeleteError('هیچ کاربری انتخاب نشده است.');
      return;
    }

    try {
      setIsDeleteLoading(true);
      setDeleteError('');
      setDeleteSuccess('');

      const adminId = selectedAdmin._id || selectedAdmin.id;

      await api.delete(`/users/admins/${adminId}`, {
        headers: authHeaders,
      });

      setDeleteSuccess('کاربر ادمین با موفقیت حذف شد.');
      await fetchAdmins();

      setTimeout(() => {
        setIsDeleteModalOpen(false);
        setDeleteSuccess('');
        setSelectedAdmin(null);
      }, 700);
    } catch (error: any) {
      setDeleteError(getErrorMessage(error, 'خطا در حذف کاربر ادمین.'));
    } finally {
      setIsDeleteLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex flex-col gap-4 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold">کاربران ادمین</h1>
            <p className="mt-1 text-sm text-base-content/70">
              مدیریت حساب‌های ادمین پنل مارکتینگ استاربات
            </p>
          </div>

          <Button onClick={openCreateModal}>ایجاد ادمین جدید</Button>
        </div>

        {listError ? (
          <div className="alert alert-error">
            <span>{listError}</span>
          </div>
        ) : null}

        <div className="rounded-2xl border border-base-300 bg-base-100 shadow-sm">
          <div className="border-b border-base-300 px-5 py-4">
            <h2 className="text-lg font-semibold">لیست کاربران ادمین</h2>
          </div>

          {isLoading ? (
            <div className="p-6">
              <div className="space-y-3">
                <div className="skeleton h-10 w-full" />
                <div className="skeleton h-10 w-full" />
                <div className="skeleton h-10 w-full" />
              </div>
            </div>
          ) : admins.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-base-content/70">هیچ کاربر ادمینی پیدا نشد.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>ردیف</th>
                    <th>نام کاربری</th>
                    <th>تاریخ ایجاد</th>
                    <th>آخرین بروزرسانی</th>
                    <th className="text-left">عملیات</th>
                  </tr>
                </thead>

                <tbody>
                  {admins.map((admin, index) => (
                    <tr key={admin._id || admin.id || `${admin.username}-${index}`}>
                      <td>{index + 1}</td>

                      <td className="font-medium">{admin.username}</td>

                      <td>{formatDate(admin.createdAt)}</td>

                      <td>{formatDate(admin.updatedAt)}</td>

                      <td>
                        <div className="flex justify-end gap-2">
                          <button
                            className="btn btn-sm btn-outline btn-info"
                            onClick={() => openEditModal(admin)}
                            type="button"
                          >
                            ویرایش
                          </button>

                          <button
                            className="btn btn-sm btn-outline btn-error"
                            onClick={() => openDeleteModal(admin)}
                            type="button"
                          >
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div
          className={`modal ${isCreateModalOpen ? 'modal-open' : ''}`}
          role="dialog"
        >
          <div className="modal-box max-w-lg rounded-2xl">
            <h3 className="text-xl font-bold">ایجاد ادمین جدید</h3>

            <p className="mt-1 text-sm text-base-content/70">
              یک حساب ادمین جدید برای دسترسی به پنل ایجاد کنید.
            </p>

            <form onSubmit={handleCreateAdmin} className="mt-6 space-y-4">
              {createError ? (
                <div className="alert alert-error">
                  <span>{createError}</span>
                </div>
              ) : null}

              {createSuccess ? (
                <div className="alert alert-success">
                  <span>{createSuccess}</span>
                </div>
              ) : null}

              <label className="form-control w-full">
                <div className="label">
                  <span className="label-text">نام کاربری</span>
                </div>

                <input
                  type="text"
                  className="input input-bordered w-full text-right"
                  placeholder="نام کاربری را وارد کنید"
                  value={createForm.username}
                  onChange={(e) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      username: e.target.value,
                    }))
                  }
                />
              </label>

              <label className="form-control w-full">
                <div className="label">
                  <span className="label-text">رمز عبور</span>
                </div>

                <input
                  type="password"
                  className="input input-bordered w-full text-right"
                  placeholder="رمز عبور را وارد کنید"
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                />
              </label>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeCreateModal}
                  disabled={isCreateLoading}
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isCreateLoading}
                >
                  {isCreateLoading ? (
                    <>
                      <span className="loading loading-spinner loading-sm" />
                      در حال ایجاد...
                    </>
                  ) : (
                    'ایجاد ادمین'
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="modal-backdrop" onClick={closeCreateModal}>
            <button type="button">بستن</button>
          </div>
        </div>

        <div
          className={`modal ${isEditModalOpen ? 'modal-open' : ''}`}
          role="dialog"
        >
          <div className="modal-box max-w-lg rounded-2xl">
            <h3 className="text-xl font-bold">ویرایش ادمین</h3>

            <p className="mt-1 text-sm text-base-content/70">
              نام کاربری را بروزرسانی کنید یا رمز عبور جدید تنظیم کنید.
            </p>

            <form onSubmit={handleEditAdmin} className="mt-6 space-y-4">
              {editError ? (
                <div className="alert alert-error">
                  <span>{editError}</span>
                </div>
              ) : null}

              {editSuccess ? (
                <div className="alert alert-success">
                  <span>{editSuccess}</span>
                </div>
              ) : null}

              <label className="form-control w-full">
                <div className="label">
                  <span className="label-text">نام کاربری</span>
                </div>

                <input
                  type="text"
                  className="input input-bordered w-full text-right"
                  placeholder="نام کاربری را وارد کنید"
                  value={editForm.username}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      username: e.target.value,
                    }))
                  }
                />
              </label>

              <label className="form-control w-full">
                <div className="label">
                  <span className="label-text">رمز عبور جدید</span>
                </div>

                <input
                  type="password"
                  className="input input-bordered w-full text-right"
                  placeholder="برای حفظ رمز فعلی، این فیلد را خالی بگذارید"
                  value={editForm.password}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                />
              </label>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeEditModal}
                  disabled={isEditLoading}
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  className="btn btn-info"
                  disabled={isEditLoading}
                >
                  {isEditLoading ? (
                    <>
                      <span className="loading loading-spinner loading-sm" />
                      در حال ذخیره...
                    </>
                  ) : (
                    'ذخیره تغییرات'
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="modal-backdrop" onClick={closeEditModal}>
            <button type="button">بستن</button>
          </div>
        </div>

        <div
          className={`modal ${isDeleteModalOpen ? 'modal-open' : ''}`}
          role="dialog"
        >
          <div className="modal-box max-w-md rounded-2xl">
            <h3 className="text-xl font-bold">حذف ادمین</h3>

            <p className="mt-3 text-sm leading-6 text-base-content/70">
              آیا از حذف ادمین{' '}
              <span className="font-semibold text-base-content">
                {selectedAdmin?.username}
              </span>{' '}
              مطمئن هستید؟
            </p>

            {deleteError ? (
              <div className="alert alert-error mt-4">
                <span>{deleteError}</span>
              </div>
            ) : null}

            {deleteSuccess ? (
              <div className="alert alert-success mt-4">
                <span>{deleteSuccess}</span>
              </div>
            ) : null}

            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={closeDeleteModal}
                disabled={isDeleteLoading}
              >
                انصراف
              </button>

              <button
                type="button"
                className="btn btn-error"
                onClick={handleDeleteAdmin}
                disabled={isDeleteLoading}
              >
                {isDeleteLoading ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    در حال حذف...
                  </>
                ) : (
                  'حذف'
                )}
              </button>
            </div>
          </div>

          <div className="modal-backdrop" onClick={closeDeleteModal}>
            <button type="button">بستن</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export const getServerSideProps = withAuth();

export default UsersList;