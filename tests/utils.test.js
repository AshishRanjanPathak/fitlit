import {
    calculateCaloriesFromMET,
    aggregateDailySummary,
    sumMacros,
    parseQuantityFromText
} from '../src/utils/calculations';

// Mock data for testing
const mockFoodLogs = [
    { calories: 300, protein_g: 30, carbs_g: 20, fat_g: 10 },
    { calories: 250, protein_g: 10, carbs_g: 40, fat_g: 5 },
];

const mockExerciseLogs = [
    { calories: 400 },
    { calories: 150 },
];

const mockUserTargets = {
    dailyCaloriesTarget: 2000,
    macroTargets: { protein: 150, carbs: 200, fat: 60 },
};

describe('Fitness Calculation Utilities', () => {

    describe('calculateCaloriesFromMET', () => {
        it('should calculate calories correctly', () => {
            // MET: 5 (e.g., moderate jogging), Weight: 70kg, Duration: 30min
            expect(calculateCaloriesFromMET(5, 70, 30)).toBe(263);
        });

        it('should return 0 if any input is missing or zero', () => {
            expect(calculateCaloriesFromMET(0, 70, 30)).toBe(0);
            expect(calculateCaloriesFromMET(5, 0, 30)).toBe(0);
            expect(calculateCaloriesFromMET(5, 70, 0)).toBe(0);
        });
    });

    describe('sumMacros', () => {
        it('should sum macros from a list of food logs', () => {
            const result = sumMacros(mockFoodLogs);
            expect(result.protein).toBe(40);
            expect(result.carbs).toBe(60);
            expect(result.fat).toBe(15);
        });
    });

    describe('aggregateDailySummary', () => {
        it('should aggregate all daily stats correctly', () => {
            const summary = aggregateDailySummary(mockFoodLogs, mockExerciseLogs, mockUserTargets);
            expect(summary.consumed_cal).toBe(550);
            expect(summary.burned_cal).toBe(550);
            expect(summary.net_cal).toBe(0);
            expect(summary.remaining_cal).toBe(2000);
            expect(summary.consumed_macros.protein).toBe(40);
        });
    });
    
    describe('parseQuantityFromText', () => {
        it('should parse a leading number', () => {
            expect(parseQuantityFromText('2 bananas')).toBe(2);
        });

        it('should parse a written number', () => {
            expect(parseQuantityFromText('one apple')).toBe(1);
            expect(parseQuantityFromText('Ten eggs')).toBe(10);
        });

        it('should default to 1 if no quantity is found', () => {
            expect(parseQuantityFromText('a glass of milk')).toBe(1);
        });
    });
});
