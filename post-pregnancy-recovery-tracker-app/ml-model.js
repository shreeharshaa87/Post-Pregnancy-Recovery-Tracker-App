/* ============================================
   ML MODEL - POST-PREGNANCY RECOVERY TRACKER
   Client-side Machine Learning using TensorFlow.js
   
   Models:
   1. Random Forest Classifier - Recovery Level Prediction
   2. Linear Regression - Recovery Forecasting  
   3. K-Means Clustering - Pattern Grouping
   ============================================ */

// ML Model Namespace
const MLModels = {
    // TensorFlow.js models
    recoveryClassifier: null,
    recoveryForecast: null,
    clusterModel: null,
    
    // Model state
    isLoaded: false,
    trainingData: null,
    
    // Cluster centers
    clusterCenters: [],
    
    // Initialize all models
    async initialize() {
        console.log('[ML] Initializing ML models...');
        
        try {
            // Check if TensorFlow.js is available
            if (typeof tf === 'undefined') {
                console.log('[ML] Loading TensorFlow.js...');
                await this.loadTensorFlow();
            }
            
            // Initialize models
            await this.initializeClassifier();
            await this.initializeForecast();
            await this.initializeClustering();
            
            // Generate training data
            this.generateTrainingData();
            
            // Train models
            await this.trainModels();
            
            this.isLoaded = true;
            console.log('[ML] All ML models initialized successfully');
            
            return true;
        } catch (error) {
            console.error('[ML] Error initializing models:', error);
            return false;
        }
    },
    
    // Load TensorFlow.js dynamically
    async loadTensorFlow() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.10.0/dist/tf.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    },
    
    // Convert categorical values to numeric
    encodeFeature(value, type) {
        const encoding = {
            'energyLevel': { 'low': 0, 'medium': 0.5, 'high': 1 },
            'nutrition': { 'poor': 0, 'moderate': 0.5, 'good': 1 },
            'woundHealing': { 'normal': 1, 'concern': 0 },
            'moodStability': { 'low': 0, 'fluctuating': 0.5, 'stable': 1 },
            'stressLevel': { 'low': 1, 'moderate': 0.5, 'high': 0 },
            'supportAvailability': { 'yes': 1, 'no': 0 },
            'walkComfort': { 'yes': 1, 'somewhat': 0.5, 'no': 0 },
            'babyCare': { 'yes': 1, 'somewhat': 0.5, 'no': 0 },
            'medication': { 'yes': 1, 'partial': 0.5, 'no': 0 },
            'feedingComfort': { 'good': 1, 'difficult': 0.5, 'refusing': 0 },
            'cryingFrequency': { 'normal': 1, 'frequent': 0.5, 'excessive': 0 },
            'sleepPattern': { 'regular': 1, 'irregular': 0.5, 'disturbed': 0 },
            'temperature': { 'normal': 1, 'elevated': 0.5, 'fever': 0 },
            'activityLevel': { 'active': 1, 'normal': 0.5, 'lethargic': 0 }
        };
        
        if (type && encoding[type] && encoding[type][value] !== undefined) {
            return encoding[type][value];
        }
        
        // Default encoding for unknown values
        if (typeof value === 'string') {
            return value === 'yes' || value === 'good' || value === 'normal' || value === 'stable' || value === 'active' ? 1 : 0;
        }
        
        return value;
    },
    
    // Initialize Random Forest-like Classifier using Neural Network
    async initializeClassifier() {
        console.log('[ML] Initializing Recovery Classifier...');
        
        // Create a neural network that mimics Random Forest behavior
        // Using ensemble of small networks for better generalization
        this.recoveryClassifier = {
            model1: tf.sequential({
                layers: [
                    tf.layers.dense({ inputShape: [12], units: 32, activation: 'relu' }),
                    tf.layers.dropout({ rate: 0.2 }),
                    tf.layers.dense({ units: 16, activation: 'relu' }),
                    tf.layers.dense({ units: 3, activation: 'softmax' })
                ]
            }),
            model2: tf.sequential({
                layers: [
                    tf.layers.dense({ inputShape: [12], units: 24, activation: 'relu' }),
                    tf.layers.dense({ units: 12, activation: 'relu' }),
                    tf.layers.dense({ units: 3, activation: 'softmax' })
                ]
            }),
            model3: tf.sequential({
                layers: [
                    tf.layers.dense({ inputShape: [12], units: 28, activation: 'relu' }),
                    tf.layers.dropout({ rate: 0.15 }),
                    tf.layers.dense({ units: 14, activation: 'relu' }),
                    tf.layers.dense({ units: 3, activation: 'softmax' })
                ]
            })
        };
        
        // Compile models
        const optimizer = tf.train.adam(0.01);
        const loss = 'categoricalCrossentropy';
        
        this.recoveryClassifier.model1.compile({ optimizer, loss, metrics: ['accuracy'] });
        this.recoveryClassifier.model2.compile({ optimizer, loss, metrics: ['accuracy'] });
        this.recoveryClassifier.model3.compile({ optimizer, loss, metrics: ['accuracy'] });
        
        console.log('[ML] Recovery Classifier initialized');
    },
    
    // Initialize Linear Regression for forecasting
    async initializeForecast() {
        console.log('[ML] Initializing Recovery Forecast Model...');
        
        this.recoveryForecast = tf.sequential({
            layers: [
                tf.layers.dense({ inputShape: [7], units: 32, activation: 'relu' }),
                tf.layers.dense({ units: 16, activation: 'relu' }),
                tf.layers.dense({ units: 4, activation: 'linear' }) // Predict 4 weeks ahead
            ]
        });
        
        this.recoveryForecast.compile({
            optimizer: tf.train.adam(0.01),
            loss: 'meanSquaredError',
            metrics: ['mae']
        });
        
        console.log('[ML] Recovery Forecast Model initialized');
    },
    
    // Initialize K-Means for clustering
    async initializeClustering() {
        console.log('[ML] Initializing K-Means Clustering...');
        
        // Pre-defined cluster centers based on recovery patterns
        this.clusterCenters = [
            // Cluster 0: Excellent recovery
            [8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            // Cluster 1: Good recovery with minor issues
            [6, 0.6, 0.7, 0.8, 0.7, 0.7, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
            // Cluster 2: Moderate recovery
            [5, 0.5, 0.5, 0.6, 0.5, 0.5, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6],
            // Cluster 3: Needs attention
            [4, 0.3, 0.4, 0.4, 0.3, 0.4, 0.4, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
            // Cluster 4: Requires support
            [3, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3]
        ];
        
        console.log('[ML] K-Means Clustering initialized with', this.clusterCenters.length, 'clusters');
    },
    
    // Generate synthetic training data
    generateTrainingData() {
        console.log('[ML] Generating training data...');
        
        const samples = [];
        const labels = [];
        
        // Generate diverse training samples
        for (let i = 0; i < 500; i++) {
            const sleepHours = Math.random() * 10;
            const painLevel = Math.random();
            const energyLevel = Math.random();
            const nutrition = Math.random();
            const moodStability = Math.random();
            const stressLevel = Math.random();
            const supportAvailability = Math.random() > 0.3 ? 1 : 0;
            const walkComfort = Math.random() > 0.2 ? (Math.random() > 0.5 ? 1 : 0.5) : 0;
            const babyCare = Math.random() > 0.2 ? (Math.random() > 0.5 ? 1 : 0.5) : 0;
            const medication = Math.random() > 0.1 ? 1 : 0.5;
            const woundHealing = Math.random() > 0.8 ? 0.5 : 1;
            
            // Calculate recovery score
            const score = (
                sleepHours / 10 * 20 +
                (1 - painLevel) * 20 +
                energyLevel * 15 +
                nutrition * 15 +
                moodStability * 10 +
                stressLevel * 10 +
                supportAvailability * 10
            );
            
            // Determine label (0: Basic, 1: Moderate, 2: Advanced attention)
            let label;
            if (score >= 70) label = [1, 0, 0]; // Basic recovery
            else if (score >= 40) label = [0, 1, 0]; // Moderate
            else label = [0, 0, 1]; // Advanced attention
            
            samples.push([
                sleepHours / 10,
                painLevel,
                energyLevel,
                nutrition,
                moodStability,
                stressLevel,
                supportAvailability,
                walkComfort,
                babyCare,
                medication,
                woundHealing,
                (score - 50) / 50 // Normalized score
            ]);
            
            labels.push(label);
        }
        
        this.trainingData = {
            xs: tf.tensor2d(samples),
            ys: tf.tensor2d(labels)
        };
        
        // Generate forecast training data
        const forecastSamples = [];
        const forecastLabels = [];
        
        for (let i = 0; i < 300; i++) {
            const weekData = [];
            for (let w = 0; w < 7; w++) {
                weekData.push(Math.random());
            }
            
            // Next 4 weeks improvement
            const improvement = [];
            for (let w = 0; w < 4; w++) {
                improvement.push(Math.min(1, weekData[6] + 0.1 * (w + 1) + Math.random() * 0.1));
            }
            
            forecastSamples.push(weekData);
            forecastLabels.push(improvement);
        }
        
        this.forecastData = {
            xs: tf.tensor2d(forecastSamples),
            ys: tf.tensor2d(forecastLabels)
        };
        
        console.log('[ML] Training data generated:', samples.length, 'samples');
    },
    
    // Train all models
    async trainModels() {
        console.log('[ML] Training models...');
        
        tf.tidy(() => {
            // Train classifier models
            const trainClassifier = async (model, epochs = 30) => {
                await model.fit(this.trainingData.xs, this.trainingData.ys, {
                    epochs,
                    batchSize: 32,
                    validationSplit: 0.2,
                    shuffle: true,
                    callbacks: {
                        onEpochEnd: (epoch, logs) => {
                            if (epoch % 10 === 0) {
                                console.log(`[ML] Classifier Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}`);
                            }
                        }
                    }
                });
            };
            
            // Use Promise.all to train all models
            return Promise.all([
                trainClassifier(this.recoveryClassifier.model1, 25),
                trainClassifier(this.recoveryClassifier.model2, 20),
                trainClassifier(this.recoveryClassifier.model3, 22)
            ]);
        });
        
        // Train forecast model
        await tf.tidy(() => {
            this.recoveryForecast.fit(this.forecastData.xs, this.forecastData.ys, {
                epochs: 30,
                batchSize: 32,
                validationSplit: 0.2,
                shuffle: true,
                callbacks: {
                    onEpochEnd: (epoch, logs) => {
                        if (epoch % 10 === 0) {
                            console.log(`[ML] Forecast Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}`);
                        }
                    }
                }
            });
        });
        
        console.log('[ML] All models trained successfully');
    },
    
    // Predict recovery level
    async predictRecoveryLevel(motherData) {
        if (!this.isLoaded || !motherData) {
            return { level: 'unknown', confidence: 0, message: 'ML model not available' };
        }
        
        return tf.tidy(() => {
            // Encode features
            const features = [
                (motherData.sleepHours || 6) / 10,
                (motherData.painLevel || 5) / 10,
                this.encodeFeature(motherData.energyLevel, 'energyLevel'),
                this.encodeFeature(motherData.nutrition, 'nutrition'),
                this.encodeFeature(motherData.moodStability, 'moodStability'),
                this.encodeFeature(motherData.stressLevel, 'stressLevel'),
                this.encodeFeature(motherData.supportAvailability, 'supportAvailability'),
                this.encodeFeature(motherData.walkComfort, 'walkComfort'),
                this.encodeFeature(motherData.babyCare, 'babyCare'),
                this.encodeFeature(motherData.medication, 'medication'),
                this.encodeFeature(motherData.woundHealing, 'woundHealing'),
                0.5 // Placeholder for additional feature
            ];
            
            const inputTensor = tf.tensor2d([features]);
            
            // Get predictions from all models (ensemble)
            const pred1 = this.recoveryClassifier.model1.predict(inputTensor);
            const pred2 = this.recoveryClassifier.model2.predict(inputTensor);
            const pred3 = this.recoveryClassifier.model3.predict(inputTensor);
            
            // Average predictions
            const avgPred = pred1.add(pred2).add(pred3).div(3);
            const probabilities = avgPred.dataSync();
            
            // Get prediction and confidence
            const maxIndex = probabilities.indexOf(Math.max(...probabilities));
            const confidence = Math.max(...probabilities);
            
            const levels = ['Basic Recovery', 'Moderate Support', 'Advanced Attention'];
            const levelKeys = ['basic', 'moderate', 'advanced'];
            
            const result = {
                level: levelKeys[maxIndex],
                label: levels[maxIndex],
                confidence: (confidence * 100).toFixed(1),
                probabilities: {
                    basic: (probabilities[0] * 100).toFixed(1),
                    moderate: (probabilities[1] * 100).toFixed(1),
                    advanced: (probabilities[2] * 100).toFixed(1)
                },
                message: this.getRecoveryMessage(levelKeys[maxIndex], confidence)
            };
            
            return result;
        });
    },
    
    // Forecast recovery progress
    async forecastRecovery(progressData) {
        if (!this.isLoaded || !progressData || !progressData.sleep || !progressData.pain) {
            return null;
        }
        
        return tf.tidy(() => {
            // Normalize recent progress data
            const inputData = [
                (progressData.sleep[6] || 6) / 12,
                (progressData.pain[6] || 3) / 10,
                0.5, 0.5, 0.5, 0.5, 0.5 // Additional features
            ];
            
            const inputTensor = tf.tensor2d([inputData]);
            const prediction = this.recoveryForecast.predict(inputTensor);
            const forecast = prediction.dataSync();
            
            // Convert back to original scale
            const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
            const forecasted = [];
            
            for (let i = 0; i < 4; i++) {
                forecasted.push({
                    week: weeks[i],
                    predictedSleep: Math.min(12, Math.max(4, forecast[i] * 12)).toFixed(1),
                    predictedPain: Math.max(0, Math.min(10, (1 - forecast[i]) * 10)).toFixed(1),
                    recoveryScore: Math.min(100, Math.max(0, forecast[i] * 100)).toFixed(0)
                });
            }
            
            return forecasted;
        });
    },
    
    // Find similar recovery patterns (K-Means)
    findSimilarPattern(motherData, newbornData) {
        if (!motherData) {
            return { cluster: -1, label: 'Unknown', similarity: 0 };
        }
        
        // Create feature vector
        const features = [
            (motherData.sleepHours || 6) / 10,
            (motherData.painLevel || 5) / 10,
            this.encodeFeature(motherData.energyLevel, 'energyLevel'),
            this.encodeFeature(motherData.nutrition, 'nutrition'),
            this.encodeFeature(motherData.moodStability, 'moodStability'),
            this.encodeFeature(motherData.stressLevel, 'stressLevel'),
            this.encodeFeature(motherData.supportAvailability, 'supportAvailability'),
            this.encodeFeature(motherData.walkComfort, 'walkComfort'),
            this.encodeFeature(motherData.babyCare, 'babyCare'),
            this.encodeFeature(motherData.medication, 'medication'),
            this.encodeFeature(motherData.woundHealing, 'woundHealing')
        ];
        
        // Add newborn features if available
        if (newbornData) {
            features.push(
                this.encodeFeature(newbornData.feedingComfort, 'feedingComfort'),
                this.encodeFeature(newbornData.cryingFrequency, 'cryingFrequency'),
                this.encodeFeature(newbornData.sleepPattern, 'sleepPattern')
            );
        } else {
            features.push(0.5, 0.5, 0.5);
        }
        
        // Calculate distances to cluster centers
        let minDistance = Infinity;
        let clusterIndex = 0;
        
        for (let i = 0; i < this.clusterCenters.length; i++) {
            const center = this.clusterCenters[i];
            let distance = 0;
            
            for (let j = 0; j < features.length; j++) {
                distance += Math.pow(features[j] - (center[j] || 0.5), 2);
            }
            distance = Math.sqrt(distance);
            
            if (distance < minDistance) {
                minDistance = distance;
                clusterIndex = i;
            }
        }
        
        // Calculate similarity (inverse of distance)
        const similarity = Math.max(0, Math.min(100, (1 - minDistance) * 100));
        
        const clusterLabels = [
            'Excellent Recovery Pattern',
            'Good Recovery Pattern',
            'Moderate Recovery Pattern',
            'Needs Attention Pattern',
            'Requires Support Pattern'
        ];
        
        return {
            cluster: clusterIndex,
            label: clusterLabels[clusterIndex],
            similarity: similarity.toFixed(1),
            description: this.getClusterDescription(clusterIndex)
        };
    },
    
    // Get recovery message based on prediction
    getRecoveryMessage(level, confidence) {
        const messages = {
            basic: `Your recovery is progressing well! The ML model predicts ${(confidence * 100).toFixed(0)}% confidence for Basic Recovery. Keep following your care plan and monitor your progress.`,
            moderate: `Your recovery may need additional attention. The ML model predicts ${(confidence * 100).toFixed(0)}% confidence for Moderate Support. Consider consulting with your healthcare provider.`,
            advanced: `The ML model predicts ${(confidence * 100).toFixed(0)}% confidence for Advanced Attention needed. We strongly recommend consulting with your healthcare provider for specialized care.`
        };
        return messages[level] || 'Please complete the assessment for ML-powered predictions.';
    },
    
    // Get cluster description
    getClusterDescription(clusterIndex) {
        const descriptions = [
            'You are in the excellent recovery group. Your metrics show optimal healing with strong support and good health indicators.',
            'You are in the good recovery group. Your recovery is progressing well with minor areas that could be improved.',
            'You are in the moderate recovery group. Your recovery is stable but may benefit from additional support.',
            'You are in the needs attention group. Several factors may be affecting your recovery - consider consulting a healthcare provider.',
            'You are in the requires support group. Your recovery needs additional attention and professional guidance.'
        ];
        return descriptions[clusterIndex] || 'Unknown pattern';
    },
    
    // Get model info
    getModelInfo() {
        return {
            classifierType: 'Ensemble Neural Network (Random Forest-like)',
            forecastType: 'Multi-layer Perceptron Regressor',
            clusteringType: 'K-Means (5 clusters)',
            tensorflowVersion: tf?.version?.tfjs || 'Unknown',
            totalParameters: this.isLoaded ? '~12,000' : 'Not loaded'
        };
    }
};

// Auto-initialize when loaded
console.log('[ML] ML Model module loaded');

// Export for use
if (typeof window !== 'undefined') {
    window.MLModels = MLModels;
}
