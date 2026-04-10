/**
 * CropsPanel – List, add, edit and delete crops
 */

import React, { useState, useEffect, useCallback } from 'react';
import { cropClient } from '../api';

const GROWTH_STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Harvest', 'Dormant'];
const CROP_TYPES = ['Vegetable', 'Fruit', 'Grain', 'Legume', 'Herb', 'Other'];

const STAGE_BADGES = {
  Seedling: 'badge-blue',
  Vegetative: 'badge-green',
  Flowering: 'badge-yellow',
  Fruiting: 'badge-green',
  Harvest: 'badge-yellow',
  Dormant: 'badge-gray',
};

const EMPTY_FORM = {
  crop_name: '',
  type: 'Vegetable',
  field_location: '',
  growth_stage: 'Seedling',
  notes: '',
};

function CropsPanel({ showToast, compact = false, onRefreshStats }) {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCrop, setEditCrop] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const fetchCrops = useCallback(async () => {
    try {
      const res = await cropClient.get('/api/crops');
      setCrops(res.data.crops);
    } catch {
      showToast('Failed to load crops', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchCrops(); }, [fetchCrops]);

  const openAddModal = () => {
    setEditCrop(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (crop) => {
    setEditCrop(crop);
    setForm({
      crop_name: crop.crop_name,
      type: crop.type,
      field_location: crop.field_location,
      growth_stage: crop.growth_stage,
      notes: crop.notes || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editCrop) {
        await cropClient.put(`/api/crops/${editCrop._id}`, form);
        showToast('Crop updated successfully ✅', 'success');
      } else {
        await cropClient.post('/api/crops', form);
        showToast('Crop added successfully 🌱', 'success');
      }
      setShowModal(false);
      fetchCrops();
      onRefreshStats?.();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to save crop', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cropId) => {
    if (!window.confirm('Delete this crop?')) return;
    try {
      await cropClient.delete(`/api/crops/${cropId}`);
      showToast('Crop deleted', 'warning');
      fetchCrops();
      onRefreshStats?.();
    } catch {
      showToast('Failed to delete crop', 'error');
    }
  };

  const displayCrops = compact ? crops.slice(0, 5) : crops;

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            🌱 {compact ? 'Recent Crops' : `Crops (${crops.length})`}
          </div>
          <button id="btn-add-crop" className="btn btn-primary btn-sm" onClick={openAddModal}>
            + Add Crop
          </button>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <span>Loading crops...</span>
            </div>
          ) : displayCrops.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🌿</div>
              <p>No crops added yet. Add your first crop!</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Type</th>
                  <th>Field</th>
                  <th>Stage</th>
                  {!compact && <th>Notes</th>}
                  {!compact && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {displayCrops.map((crop) => (
                  <tr key={crop._id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {crop.crop_name}
                    </td>
                    <td>
                      <span className="badge badge-blue">{crop.type}</span>
                    </td>
                    <td>{crop.field_location}</td>
                    <td>
                      <span className={`badge ${STAGE_BADGES[crop.growth_stage] || 'badge-gray'}`}>
                        {crop.growth_stage}
                      </span>
                    </td>
                    {!compact && <td className="text-muted">{crop.notes || '—'}</td>}
                    {!compact && (
                      <td>
                        <div className="flex gap-sm">
                          <button
                            id={`btn-edit-crop-${crop._id}`}
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditModal(crop)}
                          >
                            Edit
                          </button>
                          <button
                            id={`btn-delete-crop-${crop._id}`}
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(crop._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {compact && crops.length > 5 && (
          <div style={{ padding: '0.75rem 1.5rem', borderTop: '1px solid var(--color-border)', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            +{crops.length - 5} more crops...
          </div>
        )}
      </div>

      {/* ── Add/Edit Modal ─────────────────────────────────────────── */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target.className === 'modal-overlay' && setShowModal(false)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="card-title">{editCrop ? '✏️ Edit Crop' : '🌱 Add New Crop'}</h3>
              <button className="btn-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="crop-name">Crop Name *</label>
                    <input
                      id="crop-name"
                      type="text"
                      placeholder="e.g. Wheat"
                      value={form.crop_name}
                      onChange={(e) => setForm({ ...form, crop_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="crop-type">Type *</label>
                    <select
                      id="crop-type"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                    >
                      {CROP_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="crop-field">Field Location *</label>
                    <input
                      id="crop-field"
                      type="text"
                      placeholder="e.g. Field A, North Farm"
                      value={form.field_location}
                      onChange={(e) => setForm({ ...form, field_location: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="crop-stage">Growth Stage</label>
                    <select
                      id="crop-stage"
                      value={form.growth_stage}
                      onChange={(e) => setForm({ ...form, growth_stage: e.target.value })}
                    >
                      {GROWTH_STAGES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="crop-notes">Notes (optional)</label>
                  <input
                    id="crop-notes"
                    type="text"
                    placeholder="Any additional notes..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button id="btn-crop-submit" type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? '⏳ Saving...' : editCrop ? '💾 Update Crop' : '🌱 Add Crop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default CropsPanel;
