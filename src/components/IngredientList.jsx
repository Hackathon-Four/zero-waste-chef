import React, { useState } from 'react';
import { Trash2, Plus, Edit2, Check, ChefHat, Sparkles } from 'lucide-react';

export default function IngredientList({ ingredients, setIngredients, onGenerateRecipes, isMockMode, isGeneratingRecipes }) {
  const [newIngredient, setNewIngredient] = useState({ name: '', quantity: '', category: 'Vegetables' });
  const [isAdding, setIsAdding] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [editForm, setEditForm] = useState({ name: '', quantity: '', category: '' });

  const categories = ['Vegetables', 'Fruits', 'Meats', 'Dairy', 'Pantry', 'Grains', 'Herbs & Spices'];

  const handleDelete = (indexToDelete) => {
    setIngredients(ingredients.filter((_, idx) => idx !== indexToDelete));
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newIngredient.name.trim()) return;

    setIngredients([
      ...ingredients,
      {
        name: newIngredient.name.trim(),
        quantity: newIngredient.quantity.trim() || '1 unit',
        category: newIngredient.category,
        confidence: 1.0 // manual additions have full confidence
      }
    ]);
    setNewIngredient({ name: '', quantity: '', category: 'Vegetables' });
    setIsAdding(false);
  };

  const startEdit = (idx) => {
    setEditingIndex(idx);
    setEditForm({ ...ingredients[idx] });
  };

  const saveEdit = (idx) => {
    const updated = [...ingredients];
    updated[idx] = { ...editForm };
    setIngredients(updated);
    setEditingIndex(-1);
  };

  const getCategoryEmoji = (category) => {
    switch (category) {
      case 'Vegetables': return '🥦';
      case 'Fruits': return '🍎';
      case 'Meats': return '🥩';
      case 'Dairy': return '🧀';
      case 'Pantry': return '🥫';
      case 'Grains': return '🌾';
      case 'Herbs & Spices': return '🌿';
      default: return '🥑';
    }
  };

  return (
    <div className="glass-card">
      <h3 style={{
        fontFamily: 'var(--font-title)',
        fontSize: '18px',
        fontWeight: 700,
        marginBottom: '4px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <ChefHat size={20} style={{ color: 'hsl(var(--primary))' }} />
        Detected Ingredients
      </h3>
      <p style={{ fontSize: '13px', color: 'hsl(var(--text-secondary))', marginBottom: '16px' }}>
        Review and edit the list. Add any extra items you want to use up.
      </p>

      {/* Ingredient Items */}
      {ingredients.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '24px 0',
          color: 'hsl(var(--text-secondary))',
          fontSize: '13px'
        }}>
          No ingredients detected yet. Use the scanner above or add items manually!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
          {ingredients.map((ing, idx) => {
            const isEditing = editingIndex === idx;
            return (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'hsl(var(--surface-color))',
                  padding: '10px 14px',
                  borderRadius: '16px',
                  border: '1px solid hsl(var(--surface-border))',
                  gap: '8px',
                  animation: 'slideIn 0.25s ease-out'
                }}
              >
                {isEditing ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', flex: 1 }}>
                    <input
                      className="form-input"
                      style={{ flex: 2, padding: '6px 10px', fontSize: '13px' }}
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      placeholder="Name"
                    />
                    <input
                      className="form-input"
                      style={{ flex: 1, padding: '6px 10px', fontSize: '13px' }}
                      value={editForm.quantity}
                      onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                      placeholder="Qty"
                    />
                    <select
                      className="form-input"
                      style={{ flex: 1.5, padding: '6px 10px', fontSize: '13px' }}
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                    <span style={{ fontSize: '20px' }}>{getCategoryEmoji(ing.category)}</span>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, fontSize: '14px', color: 'hsl(var(--text-primary))' }}>
                        {ing.name}
                      </span>
                      <span style={{ fontSize: '12px', color: 'hsl(var(--text-secondary))' }}>
                        {ing.quantity || 'some'}
                      </span>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '4px' }}>
                  {isEditing ? (
                    <button
                      onClick={() => saveEdit(idx)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'hsl(var(--primary))',
                        padding: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <Check size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={() => startEdit(idx)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'hsl(var(--text-secondary))',
                        padding: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <Edit2 size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'hsl(var(--danger))',
                      padding: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Item Panel Toggle / Form */}
      {!isAdding ? (
        <button
          onClick={() => setIsAdding(true)}
          className="btn-secondary"
          style={{ padding: '8px 12px', borderRadius: '12px', fontSize: '13px', width: 'auto', marginBottom: '16px' }}
        >
          <Plus size={14} /> Add Ingredient Manually
        </button>
      ) : (
        <form onSubmit={handleAddSubmit} style={{
          background: 'hsl(var(--surface-color))',
          padding: '12px',
          borderRadius: '16px',
          border: '1px dashed hsl(var(--surface-border))',
          marginBottom: '16px',
          animation: 'slideIn 0.2s ease-out'
        }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              className="form-input"
              style={{ flex: 2, padding: '8px 10px', fontSize: '13px' }}
              placeholder="e.g. Potato"
              value={newIngredient.name}
              onChange={(e) => setNewIngredient({ ...newIngredient, name: e.target.value })}
            />
            <input
              className="form-input"
              style={{ flex: 1, padding: '8px 10px', fontSize: '13px' }}
              placeholder="e.g. 2 pieces"
              value={newIngredient.quantity}
              onChange={(e) => setNewIngredient({ ...newIngredient, quantity: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <select
              className="form-input"
              style={{ flex: 2, padding: '8px 10px', fontSize: '13px' }}
              value={newIngredient.category}
              onChange={(e) => setNewIngredient({ ...newIngredient, category: e.target.value })}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn-secondary"
              style={{ flex: 1, padding: '8px 10px', fontSize: '13px' }}
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{ flex: 1, padding: '8px 10px', fontSize: '13px' }}
            >
              Add
            </button>
          </div>
        </form>
      )}

      {/* Generate Recipes Button */}
      {ingredients.length > 0 && (
        <button
          onClick={onGenerateRecipes}
          disabled={isGeneratingRecipes}
          className={isMockMode ? 'btn-primary' : 'btn-ai'}
          style={{ width: '100%', marginTop: '8px' }}
        >
          {isGeneratingRecipes ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.2)',
                borderTopColor: '#fff',
                animation: 'rotate 1s linear infinite'
              }} />
              <span>Creating Recipes...</span>
            </div>
          ) : (
            <>
              {isMockMode ? (
                <>
                  <ChefHat size={18} /> Plan Mock Menu
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Generate AI Recipes
                </>
              )}
            </>
          )}
        </button>
      )}
    </div>
  );
}
