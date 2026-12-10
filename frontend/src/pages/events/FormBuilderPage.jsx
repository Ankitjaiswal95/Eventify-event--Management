import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Save,
  Loader2,
  Eye,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { eventService } from '../../services/eventService';
import DynamicFormRenderer from '../../components/forms/DynamicFormRenderer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractApiError } from '../../utils/formatters';

const FIELD_TYPES = [
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
];

const DEFAULT_PRESETS = [
  { name: 'fullName', label: 'Full Name', type: 'short_text', required: true, placeholder: 'Enter your full name', options: [] },
  { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'you@example.com', options: [] },
  { name: 'phone', label: 'Phone', type: 'phone', required: true, placeholder: '+91 98765 43210', options: [] },
  { name: 'college', label: 'College / University', type: 'short_text', required: false, placeholder: 'Your institution name', options: [] },
  { name: 'course', label: 'Course / Branch', type: 'short_text', required: false, placeholder: 'e.g. B.Tech CSE', options: [] },
  {
    name: 'yearOfStudy',
    label: 'Year of Study',
    type: 'dropdown',
    required: false,
    placeholder: 'Select year',
    options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'Graduated'],
  },
  { name: 'company', label: 'Company', type: 'short_text', required: false, placeholder: 'Company or organization', options: [] },
  { name: 'designation', label: 'Designation', type: 'short_text', required: false, placeholder: 'Your current role', options: [] },
  { name: 'age', label: 'Age', type: 'number', required: false, placeholder: 'Enter your age', options: [] },
  {
    name: 'gender',
    label: 'Gender',
    type: 'radio',
    required: false,
    placeholder: '',
    options: ['Male', 'Female', 'Non-binary', 'Prefer not to say'],
  },
  { name: 'address', label: 'Address', type: 'long_text', required: false, placeholder: 'City, State, Country', options: [] },
];

const makeFieldName = (label, idx) => {
  const base = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return base || `custom_field_${idx}`;
};

export default function FormBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const res = await eventService.getEventById(id);
        setEvent(res.event);
        setFields(res.event.registrationForm?.fields || []);
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load registration form'));
        navigate('/dashboard/events');
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, navigate]);

  const addPresetField = (preset) => {
    const exists = fields.some((f) => f.name === preset.name);
    if (exists) {
      toast.error(`"${preset.label}" is already in the form`);
      return;
    }
    setFields((prev) => [
      ...prev,
      {
        ...preset,
        id: `field_${preset.name}_${Date.now()}`,
        order: prev.length,
        isDefault: true,
      },
    ]);
  };

  const addCustomField = () => {
    const idx = fields.length + 1;
    setFields((prev) => [
      ...prev,
      {
        id: `field_custom_${Date.now()}`,
        name: `custom_question_${idx}`,
        label: `Custom Question ${idx}`,
        type: 'short_text',
        required: false,
        placeholder: 'Enter your answer',
        options: [],
        order: prev.length,
        isDefault: false,
      },
    ]);
  };

  const updateField = (index, updates) => {
    setFields((prev) =>
      prev.map((f, i) => {
        if (i !== index) return f;
        const merged = { ...f, ...updates };
        if (updates.label !== undefined && !f.isDefault) {
          merged.name = makeFieldName(updates.label, index);
        }
        if (
          updates.type &&
          ['dropdown', 'radio', 'checkbox'].includes(updates.type) &&
          (!merged.options || merged.options.length === 0)
        ) {
          merged.options = ['Option 1', 'Option 2'];
        }
        return merged;
      })
    );
  };

  const moveField = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    const copy = [...fields];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setFields(copy.map((f, idx) => ({ ...f, order: idx })));
  };

  const removeField = (index) => {
    if (fields[index].type === 'email' && fields.filter((f) => f.type === 'email').length <= 1) {
      toast.error('At least one Email field is required for participant confirmation');
      return;
    }
    setFields((prev) => prev.filter((_, i) => i !== index).map((f, idx) => ({ ...f, order: idx })));
  };

  const handleOptionChange = (fieldIndex, optionIndex, val) => {
    const opts = [...(fields[fieldIndex].options || [])];
    opts[optionIndex] = val;
    updateField(fieldIndex, { options: opts });
  };

  const addOption = (fieldIndex) => {
    const opts = [...(fields[fieldIndex].options || [])];
    opts.push(`Option ${opts.length + 1}`);
    updateField(fieldIndex, { options: opts });
  };

  const removeOption = (fieldIndex, optionIndex) => {
    const opts = (fields[fieldIndex].options || []).filter((_, i) => i !== optionIndex);
    updateField(fieldIndex, { options: opts });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await eventService.updateRegistrationForm(id, { fields });
      setFields(res.registrationForm.fields);
      toast.success('Registration form saved!');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save form'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading dynamic form builder..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={`/dashboard/events/${id}`}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Dynamic Registration Form Builder
            </h1>
            <p className="text-sm text-slate-500">
              {event?.name} · Add presets or custom fields. Public visitors see this exact form.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={addCustomField} className="btn-secondary">
            <Plus className="w-4 h-4" />
            <span>Add Custom Field</span>
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Form</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quick Preset Pills */}
      <div className="saas-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          Quick Add Default Fields
        </p>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_PRESETS.map((preset) => {
            const added = fields.some((f) => f.name === preset.name);
            return (
              <button
                key={preset.name}
                type="button"
                disabled={added}
                onClick={() => addPresetField(preset)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  added
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                + {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Builder + Live Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Fields Editor */}
        <div className="lg:col-span-7 space-y-3">
          {fields.map((field, index) => {
            const hasOptions = ['dropdown', 'radio', 'checkbox'].includes(field.type);
            return (
              <div key={field.id || index} className="saas-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-400">
                    FIELD #{index + 1} · {field.isDefault ? 'Default' : 'Custom'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveField(index, -1)}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === fields.length - 1}
                      onClick={() => moveField(index, 1)}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeField(index)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Remove Field"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="saas-label">Field Label *</label>
                    <input
                      type="text"
                      value={field.label}
                      onChange={(e) => updateField(index, { label: e.target.value })}
                      className="saas-input"
                    />
                  </div>
                  <div>
                    <label className="saas-label">Field Type</label>
                    <select
                      value={field.type}
                      onChange={(e) => updateField(index, { type: e.target.value })}
                      className="saas-input"
                    >
                      {FIELD_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="saas-label">Placeholder</label>
                    <input
                      type="text"
                      value={field.placeholder || ''}
                      onChange={(e) => updateField(index, { placeholder: e.target.value })}
                      className="saas-input"
                    />
                  </div>
                  <div className="pt-4">
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(field.required)}
                        onChange={(e) => updateField(index, { required: e.target.checked })}
                        className="rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Required field</span>
                    </label>
                  </div>
                </div>

                {hasOptions && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="saas-label mb-0">Choices / Options</span>
                      <button
                        type="button"
                        onClick={() => addOption(index)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        + Add Option
                      </button>
                    </div>
                    <div className="space-y-2">
                      {(field.options || []).map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => handleOptionChange(index, optIdx, e.target.value)}
                            className="saas-input py-1.5"
                          />
                          <button
                            type="button"
                            disabled={(field.options || []).length <= 1}
                            onClick={() => removeOption(index, optIdx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Form Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="saas-card p-6">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-indigo-600" />
                <h2 className="text-sm font-semibold text-slate-900">Live Public Form Preview</h2>
              </div>
              <span className="text-[11px] text-slate-400">{fields.length} fields</span>
            </div>

            <DynamicFormRenderer
              fields={fields}
              submitLabel="Test Validation (Preview)"
              onSubmit={() => toast.success('Form validation passed!')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
