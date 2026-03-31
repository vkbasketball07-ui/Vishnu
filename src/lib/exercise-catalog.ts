export type ExerciseSeed = {
  id: string;
  name: string;
  description: string;
  muscleGroups: string[];
  movementType: string;
  equipment: string[];
  difficulty: string;
  contraindicationTags: string[];
  replacementFor: string[];
};

export const EXERCISE_CATALOG: ExerciseSeed[] = [
  {
    id: "goblet-squat",
    name: "Goblet Squat",
    description: "A front-loaded squat variation using a dumbbell or kettlebell.",
    muscleGroups: ["quads", "glutes", "core"],
    movementType: "squat",
    equipment: ["dumbbell", "kettlebell"],
    difficulty: "beginner",
    contraindicationTags: ["acute-knee-pain", "severe-low-back-pain"],
    replacementFor: ["barbell-back-squat"]
  },
  {
    id: "barbell-back-squat",
    name: "Barbell Back Squat",
    description: "A foundational squat movement for lower-body strength.",
    muscleGroups: ["quads", "glutes", "core"],
    movementType: "squat",
    equipment: ["barbell", "rack"],
    difficulty: "intermediate",
    contraindicationTags: ["acute-knee-pain", "severe-low-back-pain"],
    replacementFor: []
  },
  {
    id: "dumbbell-bench-press",
    name: "Dumbbell Bench Press",
    description: "A chest press variation with a stable range of motion.",
    muscleGroups: ["chest", "triceps", "shoulders"],
    movementType: "push",
    equipment: ["dumbbell", "bench"],
    difficulty: "beginner",
    contraindicationTags: ["acute-shoulder-pain"],
    replacementFor: ["barbell-bench-press"]
  },
  {
    id: "barbell-bench-press",
    name: "Barbell Bench Press",
    description: "A classic upper-body strength movement.",
    muscleGroups: ["chest", "triceps", "shoulders"],
    movementType: "push",
    equipment: ["barbell", "bench", "rack"],
    difficulty: "intermediate",
    contraindicationTags: ["acute-shoulder-pain"],
    replacementFor: []
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    description: "A vertical pull movement that scales well for most users.",
    muscleGroups: ["lats", "upper-back", "biceps"],
    movementType: "pull",
    equipment: ["cable-machine"],
    difficulty: "beginner",
    contraindicationTags: ["acute-shoulder-pain"],
    replacementFor: ["pull-up"]
  },
  {
    id: "seated-cable-row",
    name: "Seated Cable Row",
    description: "A controlled horizontal pull for upper-back development.",
    muscleGroups: ["upper-back", "lats", "biceps"],
    movementType: "pull",
    equipment: ["cable-machine"],
    difficulty: "beginner",
    contraindicationTags: ["severe-low-back-pain"],
    replacementFor: []
  },
  {
    id: "romanian-deadlift",
    name: "Romanian Deadlift",
    description: "A hip hinge emphasizing hamstrings and glutes.",
    muscleGroups: ["hamstrings", "glutes", "low-back"],
    movementType: "hinge",
    equipment: ["barbell", "dumbbell"],
    difficulty: "intermediate",
    contraindicationTags: ["severe-low-back-pain", "acute-hamstring-strain"],
    replacementFor: []
  },
  {
    id: "leg-press",
    name: "Leg Press",
    description: "A machine-based lower-body press with reduced balance demands.",
    muscleGroups: ["quads", "glutes"],
    movementType: "squat",
    equipment: ["leg-press-machine"],
    difficulty: "beginner",
    contraindicationTags: ["acute-knee-pain"],
    replacementFor: ["barbell-back-squat"]
  },
  {
    id: "split-squat",
    name: "Split Squat",
    description: "A single-leg strength movement for balance and leg development.",
    muscleGroups: ["quads", "glutes", "core"],
    movementType: "single-leg",
    equipment: ["bodyweight", "dumbbell"],
    difficulty: "beginner",
    contraindicationTags: ["acute-knee-pain"],
    replacementFor: []
  },
  {
    id: "dumbbell-overhead-press",
    name: "Dumbbell Overhead Press",
    description: "A shoulder press variation that encourages controlled loading.",
    muscleGroups: ["shoulders", "triceps", "upper-chest"],
    movementType: "push",
    equipment: ["dumbbell", "bench"],
    difficulty: "beginner",
    contraindicationTags: ["acute-shoulder-pain", "neck-pain"],
    replacementFor: ["barbell-overhead-press"]
  },
  {
    id: "leg-curl",
    name: "Leg Curl",
    description: "Machine-based hamstring isolation work.",
    muscleGroups: ["hamstrings"],
    movementType: "isolation",
    equipment: ["leg-curl-machine"],
    difficulty: "beginner",
    contraindicationTags: ["acute-hamstring-strain"],
    replacementFor: []
  },
  {
    id: "plank",
    name: "Plank",
    description: "Core stability work with no external load.",
    muscleGroups: ["core"],
    movementType: "core",
    equipment: ["bodyweight"],
    difficulty: "beginner",
    contraindicationTags: ["pregnancy-late-stage", "acute-low-back-pain"],
    replacementFor: []
  }
];
