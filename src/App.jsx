import { useState } from 'react';
import ImageCountSelector from './components/ImageCountSelector';
import ImageUploader from './components/ImageUploader';

function App() {
  const [step, setStep] = useState(1);
  const [imageCount, setImageCount] = useState(0);

  const handleCountSelection = (count) => {
    setImageCount(count);
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
    setImageCount(0);
  };

  return (
    <div className="container">
      {step === 1 ? (
        <ImageCountSelector onNext={handleCountSelection} />
      ) : (
        <ImageUploader totalImages={imageCount} onBack={handleBack} />
      )}
    </div>
  );
}

export default App;
