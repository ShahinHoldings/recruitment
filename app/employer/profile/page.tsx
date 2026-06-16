'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Upload,
  Camera,
  X,
  Check,
  ShieldCheck,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';
import type { Company } from '@/components/employer/types';
import {
  BD_DISTRICTS,
  BD_DIVISIONS,
  INDUSTRIES,
  CULTURE_BENEFITS,
} from '@/components/employer/types';
import Link from 'next/link';

interface FormData {
  name: string;
  name_bn: string;
  tagline: string;
  industry: string;
  type: string;
  size: string;
  founded_year: string;
  location_division: string;
  location_district: string;
  website: string;
  linkedin_url: string;
  facebook_url: string;
  description: string;
  culture_tags: string[];
}

export default function EmployerProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [coverPhotoPreview, setCoverPhotoPreview] = useState<string>('');
  const [uploadingCoverPhoto, setUploadingCoverPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const [formData, setFormData] = useState<FormData>({
    name: '',
    name_bn: '',
    tagline: '',
    industry: '',
    type: '',
    size: '',
    founded_year: new Date().getFullYear().toString(),
    location_division: '',
    location_district: '',
    website: '',
    linkedin_url: '',
    facebook_url: '',
    description: '',
    culture_tags: [],
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) {
          router.push('/login');
          return;
        }
        setUser(authUser);

        // Get existing company if any
        const { data: companyData, error } = await supabase
          .from('companies')
          .select('*')
          .eq('user_id', authUser.id)
          .maybeSingle();

        if (error) throw error;

        if (companyData) {
          setCompany(companyData);
          setFormData({
            name: companyData.name || '',
            name_bn: companyData.name_bn || '',
            tagline: companyData.tagline || '',
            industry: companyData.industry || '',
            type: companyData.type || '',
            size: companyData.size || '',
            founded_year: companyData.founded_year?.toString() || new Date().getFullYear().toString(),
            location_division: companyData.location_division || '',
            location_district: companyData.location_district || '',
            website: companyData.website || '',
            linkedin_url: companyData.linkedin_url || '',
            facebook_url: companyData.facebook_url || '',
            description: companyData.description || '',
            culture_tags: companyData.culture_tags || [],
          });
          if (companyData.logo_url) {
            setLogoPreview(companyData.logo_url);
          }
          if (companyData.cover_photo_url) {
            setCoverPhotoPreview(companyData.cover_photo_url);
          }
        }

        setLoading(false);
      } catch (error) {
        console.error('Error loading profile:', error);
        setLoading(false);
      }
    };

    load();
  }, [router]);

  const calculateCompletion = (): number => {
    let completed = 0;
    const weights: Record<string, number> = {
      name: 20,
      logo: 15,
      description: 20,
      location_district: 15,
      industry: 10,
      culture_tags: 10,
      website: 10,
    };

    if (formData.name) completed += weights.name;
    if (logoPreview) completed += weights.logo;
    if (formData.description) completed += weights.description;
    if (formData.location_district) completed += weights.location_district;
    if (formData.industry) completed += weights.industry;
    if (formData.culture_tags.length > 0) completed += weights.culture_tags;
    if (formData.website) completed += weights.website;

    return Math.min(completed, 100);
  };

  const generateSlug = (name: string, id: string): string => {
    const base = name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
    const suffix = Math.random().toString(36).substring(2, 6);
    return `${base}-${suffix}`;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      setUploadingLogo(true);
      setSaveError('');

      const ext = file.name.split('.').pop();
      const path = `${user.id}/logo.${ext}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(path, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase.storage.from('company-logos').getPublicUrl(path);
      setLogoPreview(data.publicUrl);
    } catch (error) {
      console.error('Error uploading logo:', error);
      setSaveError('Failed to upload logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      setUploadingCoverPhoto(true);
      setSaveError('');

      const ext = file.name.split('.').pop();
      const path = `${user.id}/cover.${ext}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(path, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase.storage.from('company-logos').getPublicUrl(path);
      setCoverPhotoPreview(data.publicUrl);
    } catch (error) {
      console.error('Error uploading cover photo:', error);
      setSaveError('Failed to upload cover photo');
    } finally {
      setUploadingCoverPhoto(false);
    }
  };

  const handleInputChange = (
    field: keyof FormData,
    value: string | string[] | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleCultureTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      culture_tags: prev.culture_tags.includes(tag)
        ? prev.culture_tags.filter((t) => t !== tag)
        : [...prev.culture_tags, tag],
    }));
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      setSaving(true);
      setSaveError('');
      setSaveMessage('');

      if (!formData.name) {
        setSaveError('Company name is required');
        return;
      }

      if (company) {
        // Update existing company
        const { error } = await supabase
          .from('companies')
          .update({
            name: formData.name,
            name_bn: formData.name_bn,
            tagline: formData.tagline,
            industry: formData.industry,
            type: formData.type,
            size: formData.size,
            founded_year: formData.founded_year ? parseInt(formData.founded_year) : null,
            location_division: formData.location_division,
            location_district: formData.location_district,
            website: formData.website,
            linkedin_url: formData.linkedin_url,
            facebook_url: formData.facebook_url,
            description: formData.description,
            culture_tags: formData.culture_tags,
            logo_url: logoPreview,
            cover_photo_url: coverPhotoPreview,
          })
          .eq('id', company.id);

        if (error) throw error;
      } else {
        // Create new company
        const slug = generateSlug(formData.name, user.id);
        const { error } = await supabase.from('companies').insert([
          {
            user_id: user.id,
            name: formData.name,
            name_bn: formData.name_bn,
            slug,
            tagline: formData.tagline,
            industry: formData.industry,
            type: formData.type,
            size: formData.size,
            founded_year: formData.founded_year ? parseInt(formData.founded_year) : null,
            location_division: formData.location_division,
            location_district: formData.location_district,
            website: formData.website,
            linkedin_url: formData.linkedin_url,
            facebook_url: formData.facebook_url,
            description: formData.description,
            culture_tags: formData.culture_tags,
            logo_url: logoPreview,
            cover_photo_url: coverPhotoPreview,
          },
        ]);

        if (error) throw error;
      }

      setSaveMessage('Profile saved successfully!');
      setTimeout(() => {
        router.push('/employer/dashboard');
      }, 1500);
    } catch (error) {
      console.error('Error saving profile:', error);
      setSaveError('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-[#F42A41] rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading profile...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const completion = calculateCompletion();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
              {company ? 'Edit Company Profile' : 'Create Company Profile'}
            </h1>
            {company?.is_verified && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <ShieldCheck className="w-3.5 h-3.5 text-[#006A4E]" />
                <span className="text-xs font-medium text-[#006A4E]">Verified</span>
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mb-5">
            Tell candidates about your company to attract top talent
          </p>

          {/* Progress */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 mb-6">
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Completion</Label>
                <span className="text-sm font-semibold text-[#F42A41]">{completion}%</span>
              </div>
              <Progress value={completion} className="h-2" />
          </div>

          {/* Messages */}
          {saveMessage && (
            <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 flex items-center gap-3">
              <Check className="w-5 h-5" style={{ color: '#006A4E' }} />
              <span className="text-green-800">{saveMessage}</span>
            </div>
          )}
          {saveError && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-800">{saveError}</span>
            </div>
          )}
        </div>

        {/* Logo Upload Section */}
        <Card className="mb-8 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">Company Logo</CardTitle>
            <CardDescription>Upload a square image, minimum 200x200px</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              {/* Logo Preview */}
              <div className="flex-shrink-0">
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center font-bold text-lg text-white overflow-hidden bg-gray-200"
                  style={{ backgroundColor: logoPreview ? '#f0f0f0' : '#F42A41' }}
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{formData.name?.substring(0, 2).toUpperCase()}</span>
                  )}
                </div>
              </div>

              {/* Upload Input */}
              <div className="flex-1">
                <label className="relative inline-block cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">
                      {uploadingLogo ? 'Uploading...' : 'Click to upload logo'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                  </div>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cover Photo Upload Section */}
        <Card className="mb-8 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">Cover Photo</CardTitle>
            <CardDescription>Upload a banner image, recommended 1200×400px</CardDescription>
          </CardHeader>
          <CardContent>
            <label className="relative inline-block cursor-pointer w-full">
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverPhotoUpload}
                disabled={uploadingCoverPhoto}
                className="hidden"
              />
              <div
                className="w-full h-32 rounded-lg flex flex-col items-center justify-center bg-gray-100 hover:bg-gray-200 transition border-2 border-dashed border-gray-300"
                style={{
                  backgroundImage: coverPhotoPreview ? `url(${coverPhotoPreview})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {!coverPhotoPreview && (
                  <div className="text-center">
                    <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">
                      {uploadingCoverPhoto ? 'Uploading...' : 'Click to upload cover photo'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Recommended: 1200×400px</p>
                  </div>
                )}
              </div>
            </label>
          </CardContent>
        </Card>

        {/* Basic Info Section */}
        <Card className="mb-8 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">Basic Information</CardTitle>
            <CardDescription>Company name, type, and size</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-gray-700 mb-2 block">
                  Company Name (English) *
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., TechCorp Bangladesh"
                  className="rounded-lg"
                />
              </div>
              <div>
                <Label htmlFor="name_bn" className="text-sm font-medium text-gray-700 mb-2 block">
                  Company Name (Bengali)
                </Label>
                <Input
                  id="name_bn"
                  value={formData.name_bn}
                  onChange={(e) => handleInputChange('name_bn', e.target.value)}
                  placeholder="যেমন, টেককর্প বাংলাদেশ"
                  className="rounded-lg"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="tagline" className="text-sm font-medium text-gray-700 mb-2 block">
                Tagline ({formData.tagline.length}/100)
              </Label>
              <Input
                id="tagline"
                value={formData.tagline}
                onChange={(e) =>
                  handleInputChange('tagline', e.target.value.substring(0, 100))
                }
                placeholder="e.g., Building the future of work"
                maxLength={100}
                className="rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="industry" className="text-sm font-medium text-gray-700 mb-2 block">
                  Industry *
                </Label>
                <Select value={formData.industry} onValueChange={(val) => handleInputChange('industry', val)}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map((ind) => (
                      <SelectItem key={ind} value={ind}>
                        {ind}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="type" className="text-sm font-medium text-gray-700 mb-2 block">
                  Company Type
                </Label>
                <Select value={formData.type} onValueChange={(val) => handleInputChange('type', val)}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Private">Private</SelectItem>
                    <SelectItem value="Public">Public</SelectItem>
                    <SelectItem value="Government">Government</SelectItem>
                    <SelectItem value="NGO">NGO</SelectItem>
                    <SelectItem value="Multinational">Multinational</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="size" className="text-sm font-medium text-gray-700 mb-2 block">
                  Company Size
                </Label>
                <Select value={formData.size} onValueChange={(val) => handleInputChange('size', val)}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-10">1-10 employees</SelectItem>
                    <SelectItem value="11-50">11-50 employees</SelectItem>
                    <SelectItem value="51-200">51-200 employees</SelectItem>
                    <SelectItem value="200-500">200-500 employees</SelectItem>
                    <SelectItem value="500+">500+ employees</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="founded_year" className="text-sm font-medium text-gray-700 mb-2 block">
                  Founded Year
                </Label>
                <Input
                  id="founded_year"
                  type="number"
                  value={formData.founded_year}
                  onChange={(e) => handleInputChange('founded_year', e.target.value)}
                  min="1900"
                  max={new Date().getFullYear()}
                  className="rounded-lg"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location & Contact Section */}
        <Card className="mb-8 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">Location & Contact</CardTitle>
            <CardDescription>Headquarters and online presence</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="division" className="text-sm font-medium text-gray-700 mb-2 block">
                  Division
                </Label>
                <Select value={formData.location_division} onValueChange={(val) => handleInputChange('location_division', val)}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Select division" />
                  </SelectTrigger>
                  <SelectContent>
                    {BD_DIVISIONS.map((div) => (
                      <SelectItem key={div} value={div}>
                        {div}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="district" className="text-sm font-medium text-gray-700 mb-2 block">
                  District *
                </Label>
                <Select value={formData.location_district} onValueChange={(val) => handleInputChange('location_district', val)}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {BD_DISTRICTS.map((dist) => (
                      <SelectItem key={dist} value={dist}>
                        {dist}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="website" className="text-sm font-medium text-gray-700 mb-2 block">
                Website URL
              </Label>
              <Input
                id="website"
                type="url"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="https://example.com"
                className="rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="linkedin" className="text-sm font-medium text-gray-700 mb-2 block">
                  LinkedIn URL
                </Label>
                <Input
                  id="linkedin"
                  type="url"
                  value={formData.linkedin_url}
                  onChange={(e) => handleInputChange('linkedin_url', e.target.value)}
                  placeholder="https://linkedin.com/company/..."
                  className="rounded-lg"
                />
              </div>

              <div>
                <Label htmlFor="facebook" className="text-sm font-medium text-gray-700 mb-2 block">
                  Facebook URL
                </Label>
                <Input
                  id="facebook"
                  type="url"
                  value={formData.facebook_url}
                  onChange={(e) => handleInputChange('facebook_url', e.target.value)}
                  placeholder="https://facebook.com/..."
                  className="rounded-lg"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About Section */}
        <Card className="mb-8 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">About Your Company</CardTitle>
            <CardDescription>Tell candidates what makes your company special</CardDescription>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="description" className="text-sm font-medium text-gray-700 mb-2 block">
                Company Description ({formData.description.length}/2000)
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange('description', e.target.value.substring(0, 2000))
                }
                placeholder="Describe your company's mission, values, and culture..."
                maxLength={2000}
                className="rounded-lg min-h-32 resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Culture & Benefits Section */}
        <Card className="mb-8 rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">Culture & Benefits</CardTitle>
            <CardDescription>What do you offer your employees?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {CULTURE_BENEFITS.map((benefit) => (
                <button
                  key={benefit}
                  onClick={() => toggleCultureTag(benefit)}
                  className={`px-4 py-2 rounded-full font-medium text-sm transition ${
                    formData.culture_tags.includes(benefit)
                      ? 'text-white border-0'
                      : 'border border-gray-300 text-gray-700 hover:border-gray-400'
                  }`}
                  style={
                    formData.culture_tags.includes(benefit)
                      ? { backgroundColor: '#F42A41' }
                      : {}
                  }
                >
                  {benefit}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3 sm:gap-4 mb-8">
          <Button
            onClick={handleSave}
            disabled={saving || !formData.name}
            className="flex-1 h-11 text-white font-semibold hover:opacity-90 bg-[#F42A41] hover:bg-[#D42A39] border-0 rounded-xl shadow-lg shadow-[#F42A41]/20"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
          <Link href="/employer/dashboard" className="flex-1">
            <Button variant="outline" className="w-full h-11 font-medium rounded-xl" type="button">
              Cancel
            </Button>
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
