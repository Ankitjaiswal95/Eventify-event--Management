import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, Upload, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { extractApiError, getAssetUrl } from '../../utils/formatters';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(user?.logo ? getAssetUrl(user.logo) : '');
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      description: user?.description || '',
    },
  });

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('phone', values.phone);
      formData.append('description', values.description);
      if (logoFile) formData.append('logo', logoFile);

      const res = await authService.updateProfile(formData);
      refreshUser(res.user);
      toast.success('Organization profile updated');
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Organization Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Update your organization details displayed on public event pages.
        </p>
      </div>

      <div className="saas-card p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
              {logoPreview ? (
                <img src={logoPreview} alt={user?.name} className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div>
              <label className="saas-label">Organization Logo</label>
              <label className="btn-secondary py-1.5 px-3 text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload New Logo</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="saas-label">Organization Name</label>
              <input
                type="text"
                className="saas-input"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="saas-label">Phone Number</label>
              <input
                type="tel"
                className="saas-input"
                {...register('phone', { required: 'Phone is required' })}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="saas-label">Email Address</label>
            <input type="email" value={user?.email || ''} disabled className="saas-input" />
          </div>

          <div>
            <label className="saas-label">Description</label>
            <textarea
              rows={4}
              className="saas-input"
              {...register('description', { required: 'Description is required' })}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
            )}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
