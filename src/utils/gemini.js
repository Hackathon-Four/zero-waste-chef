import { GoogleGenerativeAI } from '@google/generative-ai';

// Mock responses for instant preview and demo mode
const MOCK_INGREDIENTS = [
  { name: 'Tomato', confidence: 0.98, category: 'Vegetables', quantity: '3 medium' },
  { name: 'Onion', confidence: 0.95, category: 'Vegetables', quantity: '1 large' },
  { name: 'Garlic', confidence: 0.92, category: 'Vegetables', quantity: '4 cloves' },
  { name: 'Bell Pepper', confidence: 0.89, category: 'Vegetables', quantity: '1 green' },
  { name: 'Olive Oil', confidence: 0.85, category: 'Pantry', quantity: '2 tbsp' },
  { name: 'Basil', confidence: 0.78, category: 'Herbs & Spices', quantity: 'A handful' }
];

const MOCK_RECIPES = [
  {
    title: 'Rustic Tomato & Basil Pasta Sauce',
    prepTime: '15 mins',
    cookTime: '25 mins',
    difficulty: 'Easy',
    wasteReductionTip: 'Perfect for using up ripe tomatoes that are starting to get soft. You can freeze this sauce for up to 3 months.',
    ingredients: [
      '3 medium Tomatoes (chopped)',
      '1 Onion (diced)',
      '4 cloves Garlic (minced)',
      '1 green Bell Pepper (diced)',
      '2 tbsp Olive Oil',
      'Handful of Fresh Basil (torn)'
    ],
    steps: [
      'Heat the olive oil in a pan over medium heat. Add the diced onion and bell pepper, sautéing until soft (about 5 minutes).',
      'Add the minced garlic and cook for another 1 minute until fragrant.',
      'Stir in the chopped tomatoes, bringing the mixture to a simmer. Lower the heat and let it bubble gently for 20 minutes, stirring occasionally, until the tomatoes collapse into a rich sauce.',
      'Tear in the fresh basil leaves, season with salt and pepper to taste, and serve over your favorite pasta.'
    ]
  },
  {
    title: 'Sautéed Bell Pepper & Tomato Medley',
    prepTime: '10 mins',
    cookTime: '12 mins',
    difficulty: 'Easy',
    wasteReductionTip: 'Any leftover veggies can be tossed in. Great as a side dish, or topped with a poached egg for a quick breakfast.',
    ingredients: [
      '1 green Bell Pepper (sliced)',
      '3 medium Tomatoes (sliced)',
      '1 Onion (sliced)',
      '2 cloves Garlic (sliced)',
      '1 tbsp Olive Oil'
    ],
    steps: [
      'Heat olive oil in a skillet over high heat.',
      'Add the sliced onion, bell pepper, and garlic. Stir-fry rapidly for about 5 minutes until they begin to char slightly but remain crisp.',
      'Add the tomatoes and cook for another 3-4 minutes until warmed through but still holding their shape.',
      'Season with salt, pepper, and dry herbs of your choice, then serve immediately.'
    ]
  }
];

// Split base64 string into raw data and mime type
function parseBase64Image(base64String) {
  const matches = base64String.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid base64 image format');
  }
  return {
    mimeType: matches[1],
    data: matches[2]
  };
}

/**
 * Analyzes an image of food ingredients using Gemini Vision API.
 * Falls back to mock values if no API key is set.
 */
export async function analyzeIngredients(base64Image, apiKey) {
  if (!apiKey) {
    // Simulate API network delay
    await new Promise((resolve) => setTimeout(resolve, 2500));
    return MOCK_INGREDIENTS;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const { mimeType, data } = parseBase64Image(base64Image);

    const prompt = `
      Analyze this photo of food ingredients. Identify all visible ingredients and estimate their categories and approximate quantities.
      Return the results strictly as a valid JSON array of objects, with no markdown formatting, no code block backticks, and no extra text.
      Each object in the array must follow this exact schema:
      {
        "name": "Ingredient Name (e.g. Tomato, Chicken Breast, Cheddar)",
        "confidence": 0.95, // float between 0 and 1 representing your confidence
        "category": "Category (e.g. Vegetables, Fruits, Meats, Dairy, Pantry, Grains, Herbs & Spices)",
        "quantity": "Estimated quantity (e.g. '3 medium', '500g', '1 cup', 'A pinch')"
      }
    `;

    const result = await model.generateContent([
      {
        inlineData: {
          data: data,
          mimeType: mimeType
        }
      },
      prompt
    ]);

    const response = await result.response;
    let text = response.text().trim();
    
    // Clean up markdown block wrapping if present
    if (text.startsWith('```json')) {
      text = text.substring(7, text.length - 3);
    } else if (text.startsWith('```')) {
      text = text.substring(3, text.length - 3);
    }
    
    return JSON.parse(text.trim());
  } catch (error) {
    console.error('Error in analyzeIngredients:', error);
    throw new Error('Gemini API analysis failed: ' + error.message);
  }
}

/**
 * Generates zero-waste recipes based on detected ingredients using Gemini API.
 * Falls back to mock recipes if no API key is set.
 */
export async function suggestRecipes(ingredients, apiKey) {
  if (!apiKey) {
    // Simulate API network delay
    await new Promise((resolve) => setTimeout(resolve, 3000));
    return MOCK_RECIPES;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

    const ingredientNames = ingredients.map(i => `${i.name} (${i.quantity || 'some'})`).join(', ');

    const prompt = `
      You are an expert chef specializing in zero-waste cooking.
      Given the following list of available ingredients: ${ingredientNames}.
      Generate 2-3 delicious, creative recipes that maximize the use of these ingredients and minimize waste.
      You can assume basic kitchen staples (water, salt, black pepper, basic cooking oil) are available.
      Include a specific "wasteReductionTip" for each recipe (e.g. how to store leftovers, how to use food scraps like peels/stems, or ingredient substitutions).
      
      Return the results strictly as a valid JSON array of objects, with no markdown formatting, no code block backticks, and no extra text.
      Each object must follow this exact schema:
      {
        "title": "Recipe Title",
        "prepTime": "Prep time (e.g. 15 mins)",
        "cookTime": "Cook time (e.g. 30 mins)",
        "difficulty": "Easy/Medium/Hard",
        "wasteReductionTip": "A useful, specific tip on how this recipe reduces waste or repurposes scraps",
        "ingredients": [
          "Ingredient with quantity (e.g. '3 medium Tomatoes, chopped', '2 tbsp Olive Oil')"
        ],
        "steps": [
          "Step 1 instruction...",
          "Step 2 instruction..."
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    // Clean up markdown block wrapping if present
    if (text.startsWith('```json')) {
      text = text.substring(7, text.length - 3);
    } else if (text.startsWith('```')) {
      text = text.substring(3, text.length - 3);
    }

    return JSON.parse(text.trim());
  } catch (error) {
    console.error('Error in suggestRecipes:', error);
    throw new Error('Gemini API recipe suggestion failed: ' + error.message);
  }
}
