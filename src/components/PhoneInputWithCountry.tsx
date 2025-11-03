import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { COUNTRIES, CountryOption, DEFAULT_COUNTRY } from '@/lib/countries';
import { cn } from '@/lib/utils';

interface PhoneInputWithCountryProps {
  value: string; // Full phone number including dial code (e.g., "+1 555 123 4567")
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

const PhoneInputWithCountry: React.FC<PhoneInputWithCountryProps> = ({
  value,
  onChange,
  disabled,
  placeholder = "555 123 4567",
}) => {
  // State to manage the selected country code (e.g., 'US', 'CA')
  const [selectedCountryCode, setSelectedCountryCode] = useState(DEFAULT_COUNTRY.code);
  // State to manage the local phone number part
  const [localNumber, setLocalNumber] = useState('');

  // Helper to get the current country object
  const selectedCountry = COUNTRIES.find(c => c.code === selectedCountryCode) || DEFAULT_COUNTRY;
  const selectedDialCode = selectedCountry.dialCode;

  // Effect to parse the incoming value prop (e.g., from form default values)
  useEffect(() => {
    if (value) {
      let foundCountry: CountryOption | undefined;
      let numberPart = value;

      // Iterate through countries to find the longest matching dial code
      const sortedCountries = COUNTRIES.sort((a, b) => b.dialCode.length - a.dialCode.length);

      for (const country of sortedCountries) {
        if (value.startsWith(country.dialCode)) {
          foundCountry = country;
          // Remove the dial code and trim whitespace
          numberPart = value.substring(country.dialCode.length).trim();
          break;
        }
      }

      if (foundCountry) {
        setSelectedCountryCode(foundCountry.code); // Use unique country code
        setLocalNumber(numberPart);
      } else {
        // If no dial code found, assume the number part is the whole value
        setSelectedCountryCode(DEFAULT_COUNTRY.code);
        setLocalNumber(value);
      }
    }
  }, [value]);

  // Handler for when the country code changes (new value is the unique country.code)
  const handleCountryCodeChange = (newCountryCode: string) => {
    const newCountry = COUNTRIES.find(c => c.code === newCountryCode);
    if (!newCountry) return;

    setSelectedCountryCode(newCountryCode);
    
    // Combine and notify parent form using the new dial code
    const fullNumber = `${newCountry.dialCode} ${localNumber}`.trim();
    onChange(fullNumber);
  };

  // Handler for when the local number changes
  const handleLocalNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLocalNumber = e.target.value.replace(/[^\d\s]/g, ''); // Allow only digits and spaces
    setLocalNumber(newLocalNumber);
    
    // Combine and notify parent form using the current dial code
    const fullNumber = `${selectedDialCode} ${newLocalNumber}`.trim();
    onChange(fullNumber);
  };

  return (
    <div className="flex space-x-2">
      {/* Country Code Selector */}
      <Select 
        value={selectedCountryCode} // Use unique country code here
        onValueChange={handleCountryCodeChange} 
        disabled={disabled}
      >
        <SelectTrigger className="w-[130px] flex-shrink-0"> {/* Increased width to 130px */}
          <SelectValue placeholder="Select Code">
            {/* Display the currently selected flag and dial code */}
            <span className="flex items-center flex-nowrap">
              <span className="mr-2 text-lg">{selectedCountry.flag}</span>
              <span>{selectedDialCode}</span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-[300px]">
          {COUNTRIES.map((country) => (
            <SelectItem key={country.code} value={country.code}> {/* Use unique country code as value */}
              <span className="flex items-center">
                <span className="mr-2 text-lg">{country.flag}</span>
                {country.name} ({country.dialCode})
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Phone Number Input */}
      <Input
        type="tel"
        placeholder={placeholder}
        value={localNumber}
        onChange={handleLocalNumberChange}
        disabled={disabled}
        className="flex-grow"
      />
    </div>
  );
};

export default PhoneInputWithCountry;