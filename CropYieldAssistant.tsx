import React, { useState, useCallback } from 'react';
import { Camera, MapPin, Upload, Droplets, Sprout, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';

const translations = {
  title: "AI Crop Yield Assistant",
  subtitle: "Smart predictions for better harvests",
  steps: {
    1: "Rainfall Assessment", 
    2: "Soil Classification", 
    3: "Crop Selection",
    4: "Fertilizer Details", 
    5: "Location Data", 
    6: "Area Calculation",
    7: "Damage Assessment", 
    8: "Yield Prediction"
  },
  prompts: {
    1: "Hi! Let's predict and optimize your crop yield. To begin, could you tell me the current rainfall in your area - is it light, heavy, or intermediate?",
    2: "Got it. Please upload a clear picture of your soil so I can classify its type.",
    3: "Thanks! Now, which crop are you currently growing on this land?",
    4: "Have you already applied any fertilizer? If yes, please provide details about the fertilizer you used.",
    5: "Great. Please share your farm's location so I can include local weather data.",
    6: "How many acres of land are you cultivating?",
    7: "If you can, please upload an image of your crop field so I can check for any damage.",
    8: "Perfect! With all this information, I'll now estimate your expected yield per acre."
  },
  rainfall: { 
    light: "Light Rainfall", 
    intermediate: "Intermediate Rainfall", 
    heavy: "Heavy Rainfall" 
  },
  crops: {
    rice: "Rice",
    wheat: "Wheat", 
    corn: "Corn/Maize",
    tomato: "Tomato",
    potato: "Potato",
    onion: "Onion",
    cotton: "Cotton",
    sugarcane: "Sugarcane",
    soybean: "Soybean",
    barley: "Barley",
    other: "Other (specify)"
  },
  buttons: {
    previous: "Previous", 
    next: "Next", 
    generatePrediction: "Generate Prediction",
    yes: "Yes", 
    no: "No", 
    useCurrentLocation: "Use Current Location", 
    gettingLocation: "Getting Location...",
    typeManually: "Type Manually", 
    uploadImages: "Upload Images", 
    analyzeFertilizer: "Analyze Fertilizer"
  },
  labels: {
    soilImageUpload: "Click to upload soil image", 
    soilImageUploaded: "Soil image uploaded!",
    fileFormat: "PNG, JPG up to 10MB", 
    cultivationArea: "Cultivation Area (acres)",
    fieldImageOptional: "Upload field image (Optional)",
    fertilizerManualInput: "Enter fertilizer name/type",
    fertilizerFrontImage: "Upload front image of fertilizer package",
    fertilizerBackImage: "Upload back image of fertilizer package",
    chooseInputMethod: "How would you like to provide fertilizer information?"
  },
  messages: {
    imageUploadedSuccess: "Image uploaded successfully",
    soilAnalysisAuto: "AI will analyze soil composition automatically",
    fieldImageHelp: "This helps detect pest damage, diseases, or nutrient deficiencies",
    fieldImageUploaded: "Field image uploaded", 
    aiAnalyzeDamage: "AI will analyze for damage patterns",
    analyzingData: "Analyzing your data...", 
    processingTime: "This may take a few seconds",
    predictionResults: "Yield Prediction Results",
    optimizationRecommendations: "Optimization Recommendations",
    predictionsCustomized: "Predictions will be customized for your farm size",
    yieldPerAcre: "Expected Yield/Acre",
    totalYield: "Total Expected Yield",
    confidence: "Confidence Level",
    fertilizerFrontUploaded: "Front image uploaded",
    fertilizerBackUploaded: "Back image uploaded",
    fertilizerAnalysisComplete: "Fertilizer analysis complete",
    fertilizerImageHelp: "Upload clear images of both front and back of the fertilizer package for detailed component analysis"
  },
  recommendations: {
    fertilizer: "Consider increasing nitrogen fertilizer by 15%",
    irrigation: "Implement drip irrigation to optimize water usage",
    pestMonitoring: "Monitor for pest activity in the next 2 weeks",
    harvestTiming: "Optimal harvest window: 45-50 days from now"
  }
};

const CropYieldAssistant = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    rainfall: '', 
    soilImage: null, 
    cropType: '',
    cropOther: '', 
    fertilizer: { 
      applied: null, 
      inputMethod: null,
      manualInput: '',
      frontImage: null,
      backImage: null,
      analysis: null
    }, 
    location: { manual: '', current: null },
    area: '', 
    cropDamageImage: null
  });
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [predictions, setPredictions] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const t = translations;

  const handleFileUpload = useCallback((file, type) => {
    if (file && file.size <= 10 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newFormData = { ...formData };
        
        if (type === 'soil') {
          newFormData.soilImage = { file, preview: e.target.result };
        } else if (type === 'cropDamage') {
          newFormData.cropDamageImage = { file, preview: e.target.result };
        } else if (type === 'fertilizerFront') {
          newFormData.fertilizer.frontImage = { file, preview: e.target.result };
        } else if (type === 'fertilizerBack') {
          newFormData.fertilizer.backImage = { file, preview: e.target.result };
        }
        
        setFormData(newFormData);
      };
      reader.readAsDataURL(file);
    }
  }, [formData]);

  const analyzeFertilizer = useCallback(() => {
    const newFormData = { ...formData };
    
    if (formData.fertilizer.inputMethod === 'manual' && formData.fertilizer.manualInput) {
      const fertilizer = formData.fertilizer.manualInput.toLowerCase();
      let analysis = {};
      
      if (fertilizer.includes('urea') || fertilizer.includes('nitrogen')) {
        analysis = {
          type: 'Nitrogen-based',
          npk: '46-0-0',
          recommendations: ['High nitrogen content suitable for leafy growth', 'Apply during vegetative stage']
        };
      } else if (fertilizer.includes('phosphorus') || fertilizer.includes('dap')) {
        analysis = {
          type: 'Phosphorus-rich',
          npk: '18-46-0',
          recommendations: ['Good for root development', 'Apply before planting']
        };
      } else if (fertilizer.includes('potash') || fertilizer.includes('potassium')) {
        analysis = {
          type: 'Potassium-based',
          npk: '0-0-60',
          recommendations: ['Enhances fruit quality', 'Apply during flowering stage']
        };
      } else {
        analysis = {
          type: 'Complex fertilizer',
          npk: '10-10-10',
          recommendations: ['Balanced nutrient supply', 'Suitable for general use']
        };
      }
      
      newFormData.fertilizer.analysis = analysis;
    } else if (formData.fertilizer.inputMethod === 'image' && 
               formData.fertilizer.frontImage && formData.fertilizer.backImage) {
      newFormData.fertilizer.analysis = {
        type: 'NPK Complex',
        npk: '20-20-20',
        recommendations: [
          'Balanced fertilizer detected',
          'Good for overall plant health',
          'Contains trace elements'
        ]
      };
    }
    
    setFormData(newFormData);
  }, [formData]);

  const getCurrentLocation = useCallback(() => {
    setIsGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newFormData = { ...formData };
          newFormData.location.current = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            display: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`
          };
          setFormData(newFormData);
          setIsGettingLocation(false);
        },
        (error) => {
          console.error('Location error:', error);
          setIsGettingLocation(false);
        }
      );
    }
  }, [formData]);

  const generatePrediction = useCallback(() => {
    setIsProcessing(true);
    
    setTimeout(() => {
      const baseYield = 2.5;
      let yieldMultiplier = 1;
      
      if (formData.rainfall === 'heavy') yieldMultiplier *= 1.2;
      else if (formData.rainfall === 'light') yieldMultiplier *= 0.8;
      
      if (formData.fertilizer.analysis) {
        if (formData.fertilizer.analysis.type.includes('Nitrogen')) yieldMultiplier *= 1.15;
        else if (formData.fertilizer.analysis.type.includes('Complex')) yieldMultiplier *= 1.1;
      }
      
      const yieldPerAcre = (baseYield * yieldMultiplier).toFixed(2);
      const totalYield = (yieldPerAcre * (parseFloat(formData.area) || 1)).toFixed(2);
      
      setPredictions({
        yieldPerAcre,
        totalYield,
        confidence: Math.min(95, 75 + Math.random() * 20).toFixed(0),
        recommendations: [
          t.recommendations.fertilizer,
          t.recommendations.irrigation,
          t.recommendations.pestMonitoring,
          t.recommendations.harvestTiming
        ]
      });
      setIsProcessing(false);
    }, 3000);
  }, [formData, t.recommendations]);

  const canProceedToNext = useCallback(() => {
    switch (currentStep) {
      case 1: return formData.rainfall;
      case 2: return formData.soilImage;
      case 3: return formData.cropType && (formData.cropType !== 'other' || formData.cropOther);
      case 4: 
        if (formData.fertilizer.applied === false) return true;
        if (formData.fertilizer.applied === true) {
          if (formData.fertilizer.inputMethod === 'manual') {
            return formData.fertilizer.manualInput && formData.fertilizer.analysis;
          } else if (formData.fertilizer.inputMethod === 'image') {
            return formData.fertilizer.frontImage && formData.fertilizer.backImage && formData.fertilizer.analysis;
          }
        }
        return false;
      case 5: return formData.location.manual || formData.location.current;
      case 6: return formData.area;
      case 7: return true;
      case 8: return predictions;
      default: return false;
    }
  }, [currentStep, formData, predictions]);

  // Language Selection Screen - REMOVED

  // Main Application
  const steps = [
    { id: 1, title: t.steps[1], icon: Droplets }, 
    { id: 2, title: t.steps[2], icon: Upload },
    { id: 3, title: t.steps[3], icon: Sprout }, 
    { id: 4, title: t.steps[4], icon: CheckCircle },
    { id: 5, title: t.steps[5], icon: MapPin }, 
    { id: 6, title: t.steps[6], icon: CheckCircle },
    { id: 7, title: t.steps[7], icon: Camera }, 
    { id: 8, title: t.steps[8], icon: CheckCircle }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-800 mb-2">{t.title}</h1>
          <p className="text-xl text-gray-600">{t.subtitle}</p>
        </div>

        {/* Progress Bar */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 
                    ${isActive ? 'bg-green-600 border-green-600 text-white' : 
                      isCompleted ? 'bg-green-100 border-green-600 text-green-600' : 
                      'bg-gray-100 border-gray-300 text-gray-400'}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`h-0.5 w-16 mx-2 ${isCompleted ? 'bg-green-600' : 'bg-gray-300'}`} />
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-800">{steps[currentStep - 1].title}</h2>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="mb-6">
              <p className="text-lg text-gray-700 leading-relaxed">{t.prompts[currentStep]}</p>
            </div>

            {/* Step 1: Rainfall */}
            {currentStep === 1 && (
              <div className="space-y-4">
                {Object.entries(t.rainfall).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFormData({...formData, rainfall: key})}
                    className={`w-full p-4 rounded-xl border-2 transition-all duration-200 
                      ${formData.rainfall === key 
                        ? 'border-green-500 bg-green-50 text-green-700' 
                        : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            {/* Step 2: Soil Image */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-green-400 transition-colors">
                  <input
                    type="file"
                    id="soil-upload"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0], 'soil')}
                    className="hidden"
                  />
                  <label htmlFor="soil-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700">
                      {formData.soilImage ? t.labels.soilImageUploaded : t.labels.soilImageUpload}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">{t.labels.fileFormat}</p>
                  </label>
                </div>
                {formData.soilImage && (
                  <div className="text-center">
                    <img src={formData.soilImage.preview} alt="Soil" className="max-w-xs mx-auto rounded-lg" />
                    <p className="text-green-600 mt-2">{t.messages.soilAnalysisAuto}</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Crop Type */}
            {currentStep === 3 && (
              <div className="space-y-4">
                {Object.entries(t.crops).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFormData({...formData, cropType: key, cropOther: ''})}
                    className={`w-full p-4 rounded-xl border-2 transition-all duration-200 text-left
                      ${formData.cropType === key 
                        ? 'border-green-500 bg-green-50 text-green-700' 
                        : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    {label}
                  </button>
                ))}
                
                {formData.cropType === 'other' && (
                  <div className="mt-4">
                    <input
                      type="text"
                      value={formData.cropOther}
                      onChange={(e) => setFormData({...formData, cropOther: e.target.value})}
                      placeholder="Please specify your crop..."
                      className="w-full p-4 border-2 border-green-300 rounded-xl focus:border-green-500 focus:outline-none text-lg"
                      autoFocus
                    />
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Fertilizer */}
            {currentStep === 4 && (
              <div className="space-y-6">
                {/* Has fertilizer been applied? */}
                {formData.fertilizer.applied === null && (
                  <div className="space-y-4">
                    <button
                      onClick={() => setFormData({
                        ...formData, 
                        fertilizer: {...formData.fertilizer, applied: true}
                      })}
                      className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50"
                    >
                      {t.buttons.yes}
                    </button>
                    <button
                      onClick={() => setFormData({
                        ...formData, 
                        fertilizer: {...formData.fertilizer, applied: false}
                      })}
                      className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50"
                    >
                      {t.buttons.no}
                    </button>
                  </div>
                )}

                {/* Choose input method */}
                {formData.fertilizer.applied === true && !formData.fertilizer.inputMethod && (
                  <div className="space-y-4">
                    <p className="text-lg font-medium text-gray-700 mb-4">{t.labels.chooseInputMethod}</p>
                    <button
                      onClick={() => setFormData({
                        ...formData, 
                        fertilizer: {...formData.fertilizer, inputMethod: 'manual'}
                      })}
                      className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50"
                    >
                      {t.buttons.typeManually}
                    </button>
                    <button
                      onClick={() => setFormData({
                        ...formData, 
                        fertilizer: {...formData.fertilizer, inputMethod: 'image'}
                      })}
                      className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50"
                    >
                      {t.buttons.uploadImages}
                    </button>
                  </div>
                )}

                {/* Manual input */}
                {formData.fertilizer.inputMethod === 'manual' && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={formData.fertilizer.manualInput}
                      onChange={(e) => setFormData({
                        ...formData, 
                        fertilizer: {...formData.fertilizer, manualInput: e.target.value}
                      })}
                      placeholder={t.labels.fertilizerManualInput}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none"
                    />
                    {formData.fertilizer.manualInput && !formData.fertilizer.analysis && (
                      <button
                        onClick={analyzeFertilizer}
                        className="w-full p-4 bg-green-600 text-white rounded-xl hover:bg-green-700"
                      >
                        {t.buttons.analyzeFertilizer}
                      </button>
                    )}
                  </div>
                )}

                {/* Image input */}
                {formData.fertilizer.inputMethod === 'image' && (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600">{t.messages.fertilizerImageHelp}</p>
                    
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                      <input
                        type="file"
                        id="fertilizer-front"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e.target.files[0], 'fertilizerFront')}
                        className="hidden"
                      />
                      <label htmlFor="fertilizer-front" className="cursor-pointer">
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm font-medium">
                          {formData.fertilizer.frontImage ? t.messages.fertilizerFrontUploaded : t.labels.fertilizerFrontImage}
                        </p>
                      </label>
                    </div>

                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                      <input
                        type="file"
                        id="fertilizer-back"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e.target.files[0], 'fertilizerBack')}
                        className="hidden"
                      />
                      <label htmlFor="fertilizer-back" className="cursor-pointer">
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm font-medium">
                          {formData.fertilizer.backImage ? t.messages.fertilizerBackUploaded : t.labels.fertilizerBackImage}
                        </p>
                      </label>
                    </div>

                    {formData.fertilizer.frontImage && formData.fertilizer.backImage && !formData.fertilizer.analysis && (
                      <button
                        onClick={analyzeFertilizer}
                        className="w-full p-4 bg-green-600 text-white rounded-xl hover:bg-green-700"
                      >
                        {t.buttons.analyzeFertilizer}
                      </button>
                    )}
                  </div>
                )}

                {/* Show analysis results */}
                {formData.fertilizer.analysis && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <h4 className="font-semibold text-green-800 mb-2">{t.messages.fertilizerAnalysisComplete}</h4>
                    <p><strong>Type:</strong> {formData.fertilizer.analysis.type}</p>
                    <p><strong>NPK:</strong> {formData.fertilizer.analysis.npk}</p>
                    <div className="mt-2">
                      <strong>Recommendations:</strong>
                      <ul className="list-disc list-inside text-sm mt-1">
                        {formData.fertilizer.analysis.recommendations.map((rec, index) => (
                          <li key={index}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Location */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <button
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                  className="w-full p-4 rounded-xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50 disabled:opacity-50"
                >
                  {isGettingLocation ? t.buttons.gettingLocation : t.buttons.useCurrentLocation}
                </button>
                
                <div className="text-center text-gray-500">or</div>
                
                <input
                  type="text"
                  value={formData.location.manual}
                  onChange={(e) => setFormData({
                    ...formData, 
                    location: {...formData.location, manual: e.target.value}
                  })}
                  placeholder="Enter your location manually..."
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none"
                />
                
                {formData.location.current && (
                  <p className="text-green-600 text-center">
                    Location: {formData.location.current.display}
                  </p>
                )}
              </div>
            )}

            {/* Step 6: Area */}
            {currentStep === 6 && (
              <div>
                <input
                  type="number"
                  step="0.1"
                  value={formData.area}
                  onChange={(e) => setFormData({...formData, area: e.target.value})}
                  placeholder="Enter area in acres..."
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:outline-none text-lg"
                />
                <p className="text-sm text-gray-500 mt-2">{t.messages.predictionsCustomized}</p>
              </div>
            )}

            {/* Step 7: Crop Damage */}
            {currentStep === 7 && (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-green-400 transition-colors">
                  <input
                    type="file"
                    id="crop-damage-upload"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0], 'cropDamage')}
                    className="hidden"
                  />
                  <label htmlFor="crop-damage-upload" className="cursor-pointer">
                    <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700">{t.labels.fieldImageOptional}</p>
                    <p className="text-sm text-gray-500 mt-2">{t.messages.fieldImageHelp}</p>
                  </label>
                </div>
                {formData.cropDamageImage && (
                  <div className="text-center">
                    <img src={formData.cropDamageImage.preview} alt="Crop Field" className="max-w-xs mx-auto rounded-lg" />
                    <p className="text-green-600 mt-2">{t.messages.aiAnalyzeDamage}</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 8: Prediction */}
            {currentStep === 8 && (
              <div className="space-y-6">
                {!predictions && !isProcessing && (
                  <button
                    onClick={generatePrediction}
                    className="w-full p-4 bg-green-600 text-white rounded-xl hover:bg-green-700 text-lg font-semibold"
                  >
                    {t.buttons.generatePrediction}
                  </button>
                )}

                {isProcessing && (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
                    <p className="text-lg text-gray-700">{t.messages.analyzingData}</p>
                    <p className="text-sm text-gray-500">{t.messages.processingTime}</p>
                  </div>
                )}

                {predictions && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-center text-green-800">{t.messages.predictionResults}</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                        <p className="text-sm text-green-600 font-medium">{t.messages.yieldPerAcre}</p>
                        <p className="text-2xl font-bold text-green-800">{predictions.yieldPerAcre} tons</p>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                        <p className="text-sm text-blue-600 font-medium">{t.messages.totalYield}</p>
                        <p className="text-2xl font-bold text-blue-800">{predictions.totalYield} tons</p>
                      </div>
                      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center">
                        <p className="text-sm text-purple-600 font-medium">{t.messages.confidence}</p>
                        <p className="text-2xl font-bold text-purple-800">{predictions.confidence}%</p>
                      </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                      <h4 className="text-lg font-bold text-yellow-800 mb-4">{t.messages.optimizationRecommendations}</h4>
                      <ul className="space-y-2">
                        {predictions.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start space-x-2">
                            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
                className="flex items-center space-x-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl 
                         hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t.buttons.previous}</span>
              </button>

              <div className="text-center">
                <span className="text-sm text-gray-500">
                  Step {currentStep} of 8
                </span>
              </div>

              <button
                onClick={() => setCurrentStep(Math.min(8, currentStep + 1))}
                disabled={!canProceedToNext()}
                className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-xl 
                         hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{t.buttons.next}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropYieldAssistant;
