'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Droplet,
  Building2,
  MapPin,
  Calendar,
  Phone,
  Smartphone,
  Info,
  AlertTriangle,
  Minus,
  Plus,
  CheckSquare,
  Square,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { soundEffects } from '@/lib/sound/soundEffects';
import { BloodGroup, User } from '@/types/user.types';
import {
  LocationSelector,
  LocationValue,
} from '@/components/ui/LocationSelector';
import { matchUserLocationToGeo } from '@/constants/bangladeshGeo';

export const BLOOD_GROUPS: { value: BloodGroup; label: string }[] = [
  { value: 'A_POSITIVE', label: 'A+' },
  { value: 'A_NEGATIVE', label: 'A-' },
  { value: 'B_POSITIVE', label: 'B+' },
  { value: 'B_NEGATIVE', label: 'B-' },
  { value: 'AB_POSITIVE', label: 'AB+' },
  { value: 'AB_NEGATIVE', label: 'AB-' },
  { value: 'O_POSITIVE', label: 'O+' },
  { value: 'O_NEGATIVE', label: 'O-' },
];

export function mapToBloodGroupValue(bg?: string | null): BloodGroup | '' {
  if (!bg || (bg as string) === 'NONE') return '';
  const normalized = bg.trim().toUpperCase();
  const directMatch = BLOOD_GROUPS.find(
    (g) => g.value === normalized || g.label === normalized
  );
  if (directMatch) return directMatch.value;

  const converted = normalized
    .replace('+', '_POSITIVE')
    .replace('-', '_NEGATIVE');
  const convertedMatch = BLOOD_GROUPS.find((g) => g.value === converted);
  if (convertedMatch) return convertedMatch.value;

  return '';
}

function formatDateTimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getDefaultNeededDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(12, 0, 0, 0);
  return formatDateTimeLocal(d);
}

/** Shared blood request composer form state, auto-fill, reset & validation hook. */
export function useBloodComposerForm(user?: User | null) {
  const [forMyself, setForMyself] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [units, setUnits] = useState('1');
  const [hospitalName, setHospitalName] = useState('');
  const [locationValue, setLocationValue] = useState<LocationValue>(() => {
    const matched = matchUserLocationToGeo(user);
    return {
      country: matched.country,
      countryCode: matched.countryCode,
      state: matched.state,
      city: matched.city,
      location: matched.location,
    };
  });
  const [contactNumber, setContactNumber] = useState('');
  const [alternateContact, setAlternateContact] = useState('');
  const [neededDate, setNeededDate] = useState(getDefaultNeededDate);
  const [problem, setProblem] = useState('');
  const [bloodNote, setBloodNote] = useState('');

  useEffect(() => {
    if (user) {
      const matched = matchUserLocationToGeo(user);
      if (matched.location) {
        setLocationValue((prev) =>
          !prev.location
            ? {
                country: matched.country,
                countryCode: matched.countryCode,
                state: matched.state,
                city: matched.city,
                location: matched.location,
              }
            : prev
        );
      }
    }
  }, [user]);

  useEffect(() => {
    if (forMyself && user) {
      if (user.name) setPatientName(user.name);
      if (user.bloodGroup) {
        const bgVal = mapToBloodGroupValue(user.bloodGroup);
        if (bgVal) setBloodGroup(bgVal);
      }
      const matched = matchUserLocationToGeo(user);
      if (matched.location) {
        setLocationValue({
          country: matched.country,
          countryCode: matched.countryCode,
          state: matched.state,
          city: matched.city,
          location: matched.location,
        });
      }
    }
  }, [forMyself, user]);

  const effectivePatientName = (
    forMyself ? user?.name || patientName : patientName
  ).trim();

  const isValid = Boolean(
    bloodGroup &&
      effectivePatientName &&
      hospitalName.trim() &&
      (locationValue.location?.trim() || locationValue.city?.trim()) &&
      contactNumber.trim()
  );

  const reset = useCallback(() => {
    setForMyself(false);
    setPatientName('');
    setBloodGroup('');
    setUnits('1');
    setHospitalName('');
    const matched = matchUserLocationToGeo(user);
    setLocationValue({
      country: matched.country,
      countryCode: matched.countryCode,
      state: matched.state,
      city: matched.city,
      location: matched.location,
    });
    setContactNumber('');
    setAlternateContact('');
    setNeededDate(getDefaultNeededDate());
    setProblem('');
    setBloodNote('');
  }, [user]);

  const hydrate = useCallback((br: any) => {
    if (!br) return;
    setForMyself(Boolean(br.forMyself));
    setPatientName(br.patientName || '');
    if (br.bloodGroup) {
      setBloodGroup(mapToBloodGroupValue(br.bloodGroup));
    }
    setUnits(String(br.units || 1));
    setHospitalName(br.hospitalName || '');
    setLocationValue({
      country: br.country || 'Bangladesh',
      countryCode: br.countryCode || 'BD',
      state: br.state || '',
      city: br.city || '',
      location: br.location || '',
    });
    setContactNumber(br.contactNumber || '');
    setAlternateContact(br.alternateContact || '');
    if (br.neededDate) {
      const parsed = new Date(br.neededDate);
      if (!isNaN(parsed.getTime())) {
        setNeededDate(formatDateTimeLocal(parsed));
      }
    }
    setProblem(br.problem || '');
    setBloodNote(br.note || '');
  }, []);

  const composerProps = {
    bloodGroup,
    onChangeBloodGroup: setBloodGroup,
    forMyself,
    onToggleForMyself: () => setForMyself((prev) => !prev),
    patientName,
    onChangePatientName: setPatientName,
    units,
    onChangeUnits: setUnits,
    hospitalName,
    onChangeHospitalName: setHospitalName,
    locationValue,
    onChangeLocationValue: setLocationValue,
    contactNumber,
    onChangeContactNumber: setContactNumber,
    alternateContact,
    onChangeAlternateContact: setAlternateContact,
    neededDate,
    onChangeNeededDate: setNeededDate,
    problem,
    onChangeProblem: setProblem,
    bloodNote,
    onChangeBloodNote: setBloodNote,
  };

  return {
    forMyself,
    patientName,
    effectivePatientName,
    bloodGroup,
    units,
    hospitalName,
    locationValue,
    contactNumber,
    alternateContact,
    neededDate,
    problem,
    bloodNote,
    isValid,
    reset,
    hydrate,
    composerProps,
  };
}

export interface MobileBloodComposerProps {
  bloodGroup: BloodGroup | '';
  onChangeBloodGroup: (group: BloodGroup) => void;
  forMyself: boolean;
  onToggleForMyself: () => void;
  patientName: string;
  onChangePatientName: (name: string) => void;
  units: string;
  onChangeUnits: (units: string) => void;
  hospitalName: string;
  onChangeHospitalName: (name: string) => void;
  locationValue: LocationValue;
  onChangeLocationValue: (val: LocationValue) => void;
  contactNumber: string;
  onChangeContactNumber: (phone: string) => void;
  alternateContact: string;
  onChangeAlternateContact: (phone: string) => void;
  neededDate: string;
  onChangeNeededDate: (date: string) => void;
  problem: string;
  onChangeProblem: (val: string) => void;
  bloodNote: string;
  onChangeBloodNote: (val: string) => void;
  user?: User | null;
  locale?: string;
}

export function MobileBloodComposer({
  bloodGroup,
  onChangeBloodGroup,
  forMyself,
  onToggleForMyself,
  patientName,
  onChangePatientName,
  units,
  onChangeUnits,
  hospitalName,
  onChangeHospitalName,
  locationValue,
  onChangeLocationValue,
  contactNumber,
  onChangeContactNumber,
  alternateContact,
  onChangeAlternateContact,
  neededDate,
  onChangeNeededDate,
  problem,
  onChangeProblem,
  bloodNote,
  onChangeBloodNote,
  user,
  locale = 'bn',
}: MobileBloodComposerProps) {
  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* SECTION 1: BLOOD & PATIENT INFO */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-rose-100 dark:bg-rose-950/70 flex items-center justify-center">
              <Droplet className="h-4 w-4 text-rose-600 fill-rose-600" />
            </div>
            <h4 className="text-[15px] font-bold text-[#1c1e21] dark:text-[#e4e6eb]">
              {locale === 'bn' ? 'রোগী ও রক্তের তথ্য' : 'Blood & Patient Info'}
            </h4>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-[10.5px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-wider">
            {locale === 'bn' ? 'জরুরি' : 'Emergency'}
          </span>
        </div>

        {/* 1. Blood Group Needed (4x2 Grid) */}
        <div className="space-y-2">
          <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn'
              ? 'রক্তের গ্রুপ নির্বাচন করুন *'
              : 'Blood Group Needed *'}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {BLOOD_GROUPS.map((group) => {
              const isSelected = bloodGroup === group.value;
              return (
                <button
                  key={group.value}
                  type="button"
                  onClick={() => {
                    onChangeBloodGroup(group.value);
                    soundEffects.playTab();
                  }}
                  className={cn(
                    'h-11 rounded-2xl text-[14.5px] flex items-center justify-center transition-all active:scale-95 cursor-pointer border',
                    isSelected
                      ? 'bg-rose-600 border-rose-600 font-black text-white shadow-md shadow-rose-500/25'
                      : 'bg-[#f0f2f5] dark:bg-[#242526] border-transparent font-bold text-[#1c1e21] dark:text-[#e4e6eb] hover:border-rose-300'
                  )}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          {forMyself && !user?.bloodGroup && (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span className="text-[12.5px] text-amber-700 dark:text-amber-400 font-medium">
                {locale === 'bn'
                  ? 'প্রোফাইলে রক্তের গ্রুপ যুক্ত নেই, এখান থেকে বেছে নিন'
                  : 'Blood group not set in profile, please select here'}
              </span>
            </div>
          )}
        </div>

        {/* 2. Patient Name with "For myself" Toggle */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn' ? 'রোগীর নাম *' : 'Patient Name *'}
            </label>
            <button
              type="button"
              onClick={onToggleForMyself}
              className="flex items-center gap-1.5 py-1 px-1 rounded-lg hover:opacity-80 cursor-pointer"
            >
              {forMyself ? (
                <CheckSquare className="h-[18px] w-[18px] text-rose-600" />
              ) : (
                <Square className="h-[18px] w-[18px] text-[#65676b] dark:text-[#8e8e93]" />
              )}
              <span
                className={cn(
                  'text-[13.5px]',
                  forMyself
                    ? 'font-bold text-rose-600 dark:text-rose-400'
                    : 'font-semibold text-[#65676b] dark:text-[#b0b3b8]'
                )}
              >
                {locale === 'bn' ? 'নিজের জন্য' : 'For myself'}
              </span>
            </button>
          </div>

          <input
            type="text"
            value={patientName}
            onChange={(e) => onChangePatientName(e.target.value)}
            placeholder={locale === 'bn' ? 'রোগীর পূর্ণ নাম' : 'Patient Full Name'}
            className="w-full h-12 rounded-2xl bg-[#f0f2f5] dark:bg-[#242526] px-4 text-[15px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] border border-transparent focus:border-rose-400 focus:outline-hidden transition-colors"
          />
        </div>

        {/* 3. Units (Bags) Needed - Stepper & Quick Chips */}
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn' ? 'কত ব্যাগ রক্ত প্রয়োজন *' : 'Units (Bags) Needed *'}
          </label>
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Stepper Controls */}
            <div className="flex items-center h-11 rounded-2xl bg-[#f0f2f5] dark:bg-[#242526] p-1">
              <button
                type="button"
                onClick={() => {
                  const cur = parseInt(units, 10) || 1;
                  if (cur > 1) onChangeUnits(String(cur - 1));
                }}
                className="h-9 w-9 rounded-xl flex items-center justify-center bg-white dark:bg-[#18191a] shadow-xs active:scale-95 cursor-pointer"
                aria-label="Decrease units"
              >
                <Minus className="h-4 w-4 text-rose-600" />
              </button>
              <span className="px-2.5 min-w-[60px] text-center text-[13.5px] font-black text-[#050505] dark:text-[#e4e6eb]">
                {units || '1'} {locale === 'bn' ? 'ব্যাগ' : 'Bag'}
              </span>
              <button
                type="button"
                onClick={() => {
                  const cur = parseInt(units, 10) || 0;
                  onChangeUnits(String(cur + 1));
                }}
                className="h-9 w-9 rounded-xl flex items-center justify-center bg-white dark:bg-[#18191a] shadow-xs active:scale-95 cursor-pointer"
                aria-label="Increase units"
              >
                <Plus className="h-4 w-4 text-rose-600" />
              </button>
            </div>

            {/* Quick Select Chips */}
            <div className="flex flex-1 items-center gap-1.5 min-w-[180px]">
              {['1', '2', '3', '4'].map((num) => {
                const isSelected = units === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onChangeUnits(num)}
                    className={cn(
                      'h-11 flex-1 rounded-2xl text-[13px] font-bold flex items-center justify-center border transition-all active:scale-95 cursor-pointer',
                      isSelected
                        ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400'
                        : 'bg-[#f0f2f5] dark:bg-[#242526] border-transparent text-[#65676b] dark:text-[#b0b3b8]'
                    )}
                  >
                    {num} {locale === 'bn' ? 'ব্যাগ' : 'Bag'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="h-px w-full bg-[#eceef2] dark:bg-[#2a2b2d]" />

      {/* SECTION 2: HOSPITAL, LOCATION & TIME */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-blue-100 dark:bg-blue-950/70 flex items-center justify-center">
            <Building2 className="h-4 w-4 text-[#0866FF]" />
          </div>
          <h4 className="text-[15px] font-bold text-[#1c1e21] dark:text-[#e4e6eb]">
            {locale === 'bn'
              ? 'হাসপাতাল, লোকেশন ও সময়'
              : 'Hospital, Location & Time'}
          </h4>
        </div>

        {/* Hospital Name */}
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn' ? 'হাসপাতালের নাম *' : 'Hospital Name *'}
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={hospitalName}
              onChange={(e) => onChangeHospitalName(e.target.value)}
              placeholder={
                locale === 'bn'
                  ? 'যেমন: ঢাকা মেডিকেল কলেজ হাসপাতাল'
                  : 'e.g. Dhaka Medical College Hospital'
              }
              className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 pr-11 text-[15px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-rose-400 focus:outline-hidden transition-colors"
            />
            <Building2 className="absolute right-3.5 h-[18px] w-[18px] text-rose-600 pointer-events-none" />
          </div>
        </div>

        {/* Location of Blood Need */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-rose-600" />
            <label className="text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn'
                ? 'রক্তের প্রয়োজনস্থল (লোকেশন) *'
                : 'Location of Blood Need *'}
            </label>
          </div>
          <LocationSelector
            value={locationValue}
            onChange={onChangeLocationValue}
            locale={locale === 'en' ? 'en' : 'bn'}
          />
        </div>

        {/* Needed Date & Time */}
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn'
              ? 'কখন রক্তের প্রয়োজন? (তারিখ ও সময়)'
              : 'Needed Date & Time'}
          </label>
          <div className="relative flex items-center">
            <Calendar className="absolute left-3.5 h-[18px] w-[18px] text-rose-600 pointer-events-none" />
            <input
              type="datetime-local"
              value={neededDate}
              onChange={(e) => onChangeNeededDate(e.target.value)}
              className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] pl-10 pr-4 text-[14.5px] text-[#050505] dark:text-[#e4e6eb] focus:border-rose-400 focus:outline-hidden transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="h-px w-full bg-[#eceef2] dark:bg-[#2a2b2d]" />

      {/* SECTION 3: CONTACT DETAILS */}
      <div className="space-y-3.5">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-emerald-100 dark:bg-emerald-950/70 flex items-center justify-center">
            <Phone className="h-4 w-4 text-emerald-600" />
          </div>
          <h4 className="text-[15px] font-bold text-[#1c1e21] dark:text-[#e4e6eb]">
            {locale === 'bn' ? 'যোগাযোগের তথ্য' : 'Contact Details'}
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn' ? 'মোবাইল নম্বর *' : 'Contact Phone *'}
            </label>
            <div className="relative flex items-center">
              <input
                type="tel"
                value={contactNumber}
                onChange={(e) => onChangeContactNumber(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 pr-10 text-[15px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-rose-400 focus:outline-hidden transition-colors"
              />
              <Phone className="absolute right-3.5 h-4 w-4 text-rose-600 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
              {locale === 'bn' ? 'বিকল্প নম্বর (ঐচ্ছিক)' : 'Alternate Phone'}
            </label>
            <div className="relative flex items-center">
              <input
                type="tel"
                value={alternateContact}
                onChange={(e) => onChangeAlternateContact(e.target.value)}
                placeholder="018XXXXXXXX"
                className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 pr-10 text-[15px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-rose-400 focus:outline-hidden transition-colors"
              />
              <Smartphone className="absolute right-3.5 h-4 w-4 text-[#8e8e93] dark:text-[#6e6e73] pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      <div className="h-px w-full bg-[#eceef2] dark:bg-[#2a2b2d]" />

      {/* SECTION 4: ADDITIONAL DETAILS (OPTIONAL) */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-amber-100 dark:bg-amber-950/70 flex items-center justify-center">
              <Info className="h-4 w-4 text-amber-600" />
            </div>
            <h4 className="text-[15px] font-bold text-[#1c1e21] dark:text-[#e4e6eb]">
              {locale === 'bn' ? 'অতিরিক্ত তথ্য' : 'Additional Details'}
            </h4>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#f0f2f5] dark:bg-[#242526] text-[10.5px] font-bold text-[#65676b] dark:text-[#b0b3b8] uppercase tracking-wider">
            {locale === 'bn' ? 'ঐচ্ছিক' : 'Optional'}
          </span>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn' ? 'রোগের কারণ বা সমস্যা' : 'Medical Reason / Problem'}
          </label>
          <input
            type="text"
            value={problem}
            onChange={(e) => onChangeProblem(e.target.value)}
            placeholder={
              locale === 'bn'
                ? 'যেমন: ডেলিভারি রোগী, রক্তের হিমোগ্লোবিন কমে গেছে'
                : 'e.g. Delivery patient, low hemoglobin'
            }
            className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 text-[15px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-rose-400 focus:outline-hidden transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#65676b] dark:text-[#b0b3b8]">
            {locale === 'bn' ? 'জরুরি নির্দেশনা বা নোট' : 'Additional Note'}
          </label>
          <input
            type="text"
            value={bloodNote}
            onChange={(e) => onChangeBloodNote(e.target.value)}
            placeholder={
              locale === 'bn'
                ? 'যেমন: রোগীর অবস্থা আশঙ্কাজনক বা দ্রুত যোগাযোগ করুন'
                : 'e.g. Please call only if you can donate'
            }
            className="w-full h-12 rounded-2xl border border-transparent bg-[#f0f2f5] dark:bg-[#242526] px-4 text-[15px] text-[#050505] dark:text-[#e4e6eb] placeholder:text-[#8e8e93] dark:placeholder:text-[#6e6e73] focus:border-rose-400 focus:outline-hidden transition-colors"
          />
        </div>
      </div>
    </div>
  );
}
