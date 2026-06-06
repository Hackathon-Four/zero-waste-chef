import React, { useState } from 'react';
import { Clock, BookOpen, AlertCircle, ChevronDown, ChevronUp, Leaf, CheckSquare } from 'lucide-react';

export default function RecipeSuggestions({ recipes, isGenerating }) {
  const [expandedIndex, setExpandedIndex] = useState(0); // expand first recipe by default

  const toggleExpand = (idx) => {
    setExpandedIndex(expandedIndex === idx ? -1 : idx);
  };

  if (isGenerating) {
    return (
      <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
        <div style={{
          width: '40px',
          height: '40px',
          margin: '0 auto 16px auto',
          borderRadius: '50%',
          border: '3px solid rgba(16, 185, 129, 0.1)',
          borderTopColor: 'hsl(var(--primary))',
          animation: 'rotate 1s linear infinite'
        }} />
        <h4 style={{ fontFamily: 'var(--font-title)', fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>
          Stirring up the ideas...
        </h4>
        <p style={{ fontSize: '13px', color: 'hsl(var(--text-secondary))' }}>
          AI is analyzing your ingredients to create custom, waste-reducing recipes. This takes a few seconds.
        </p>
      </div>
    );
  }

  if (!recipes || recipes.length === 0) {
    return null;
  }

  return (
    <div style={{ animation: 'slideIn 0.4s ease-out' }}>
      <h3 style={{
        fontFamily: 'var(--font-title)',
        fontSize: '18px',
        fontWeight: 700,
        marginBottom: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        paddingLeft: '4px'
      }}>
        <BookOpen size={20} style={{ color: 'hsl(var(--accent-purple))' }} />
        Recommended Zero-Waste Recipes
      </h3>

      {recipes.map((recipe, idx) => {
        const isExpanded = expandedIndex === idx;
        return (
          <div 
            key={idx}
            className="glass-card"
            style={{
              padding: '0',
              overflow: 'hidden',
              marginBottom: '12px',
              border: isExpanded ? '1px solid rgba(var(--primary-rgb), 0.3)' : '1px solid hsl(var(--surface-border))',
              boxShadow: isExpanded ? '0 8px 20px rgba(0,0,0,0.4)' : 'none'
            }}
          >
            {/* Header Accordion */}
            <div 
              onClick={() => toggleExpand(idx)}
              style={{
                padding: '16px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                background: isExpanded ? 'rgba(255,255,255,0.02)' : 'transparent',
                transition: 'background 0.25s'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, paddingRight: '10px' }}>
                <h4 style={{
                  fontFamily: 'var(--font-title)',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: isExpanded ? 'hsl(var(--primary))' : 'hsl(var(--text-primary))'
                }}>
                  {recipe.title}
                </h4>
                <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'hsl(var(--text-secondary))' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} /> {recipe.prepTime || '10 mins'} prep
                  </span>
                  <span>•</span>
                  <span>{recipe.difficulty || 'Easy'}</span>
                </div>
              </div>
              <div>
                {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
            </div>

            {/* Expandable Body */}
            {isExpanded && (
              <div style={{
                padding: '0 20px 20px 20px',
                borderTop: '1px solid rgba(255,255,255,0.03)',
                animation: 'slideIn 0.2s ease-out'
              }}>
                {/* Waste Reduction Callout */}
                {recipe.wasteReductionTip && (
                  <div style={{
                    marginTop: '16px',
                    background: 'rgba(16, 185, 129, 0.06)',
                    border: '1px dashed rgba(16, 185, 129, 0.3)',
                    padding: '12px',
                    borderRadius: '12px',
                    display: 'flex',
                    gap: '10px',
                    fontSize: '12px',
                    lineHeight: '1.4',
                    color: 'hsl(var(--text-primary))'
                  }}>
                    <Leaf size={16} style={{ color: 'hsl(var(--primary))', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong style={{ color: 'hsl(var(--primary))' }}>Zero-Waste Tip:</strong> {recipe.wasteReductionTip}
                    </div>
                  </div>
                )}

                {/* Ingredients needed */}
                <h5 style={{
                  fontFamily: 'var(--font-title)',
                  fontSize: '13px',
                  fontWeight: 700,
                  marginTop: '16px',
                  marginBottom: '8px',
                  color: 'hsl(var(--text-primary))'
                }}>
                  Ingredients Required:
                </h5>
                <ul style={{
                  listStyle: 'none',
                  paddingLeft: '0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}>
                  {recipe.ingredients.map((ing, iIdx) => (
                    <li 
                      key={iIdx}
                      style={{
                        fontSize: '12.5px',
                        color: 'hsl(var(--text-secondary))',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'hsl(var(--primary))' }} />
                      {ing}
                    </li>
                  ))}
                </ul>

                {/* Step-by-step instructions */}
                <h5 style={{
                  fontFamily: 'var(--font-title)',
                  fontSize: '13px',
                  fontWeight: 700,
                  marginTop: '16px',
                  marginBottom: '8px',
                  color: 'hsl(var(--text-primary))'
                }}>
                  Preparation Steps:
                </h5>
                <ol style={{
                  paddingLeft: '0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  {recipe.steps.map((step, sIdx) => (
                    <li 
                      key={sIdx}
                      style={{
                        fontSize: '12.5px',
                        color: 'hsl(var(--text-secondary))',
                        lineHeight: '1.4',
                        listStylePosition: 'inside',
                        display: 'flex',
                        gap: '8px'
                      }}
                    >
                      <span style={{
                        color: 'hsl(var(--primary))',
                        fontWeight: 'bold',
                        minWidth: '18px'
                      }}>
                        {sIdx + 1}.
                      </span>
                      <span style={{ flex: 1 }}>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
