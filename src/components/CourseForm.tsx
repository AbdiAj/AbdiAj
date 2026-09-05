'use client';

import { useState } from 'react';
import { saveCourseAction } from '@/actions/admin';
import { slugify } from '@/lib/utils';

export type CourseFormData = {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  categoryId: string;
  instructorId: string;
  level: string;
  language: string;
  price: number;
  compareAtPrice: number | null;
  thumbnail: string;
  requirements: string[];
  outcomes: string[];
  tags: string[];
  published: boolean;
  featured: boolean;
};

export default function CourseForm({
  course,
  categories,
  instructors,
  thumbnails,
  strings,
}: {
  course?: CourseFormData;
  categories: { id: string; name: string }[];
  instructors: { id: string; name: string }[];
  thumbnails: string[];
  strings: {
    save: string;
    saving: string;
    title: string;
    slug: string;
    subtitle: string;
    description: string;
    category: string;
    instructor: string;
    level: string;
    language: string;
    price: string;
    compareAt: string;
    thumbnail: string;
    requirements: string;
    outcomes: string;
    tags: string;
    published: string;
    featured: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    somali: string;
    english: string;
    arabic: string;
    listHint: string;
    priceHint: string;
  };
}) {
  const [title, setTitle] = useState(course?.title ?? '');
  const [slug, setSlug] = useState(course?.slug ?? '');
  const [pending, setPending] = useState(false);

  return (
    <form action={saveCourseAction} onSubmit={() => setPending(true)} className="space-y-6">
      {course?.id && <input type="hidden" name="id" value={course.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="label">
            {strings.title}
          </label>
          <input
            id="title"
            name="title"
            required
            minLength={4}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!course?.id) setSlug(slugify(event.target.value));
            }}
            className="input"
          />
        </div>

        <div>
          <label htmlFor="slug" className="label">
            {strings.slug}
          </label>
          <input
            id="slug"
            name="slug"
            required
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            className="input font-mono text-xs"
          />
        </div>

        <div>
          <label htmlFor="thumbnail" className="label">
            {strings.thumbnail}
          </label>
          <select
            id="thumbnail"
            name="thumbnail"
            defaultValue={course?.thumbnail ?? thumbnails[0]}
            className="input"
          >
            {thumbnails.map((item) => (
              <option key={item} value={item}>
                {item.replace('/courses/', '').replace('.svg', '')}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="subtitle" className="label">
            {strings.subtitle}
          </label>
          <input
            id="subtitle"
            name="subtitle"
            required
            minLength={4}
            defaultValue={course?.subtitle}
            className="input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="label">
            {strings.description}
          </label>
          <textarea
            id="description"
            name="description"
            required
            minLength={10}
            rows={5}
            defaultValue={course?.description}
            className="input resize-y"
          />
        </div>

        <div>
          <label htmlFor="categoryId" className="label">
            {strings.category}
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={course?.categoryId ?? categories[0]?.id}
            className="input"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="instructorId" className="label">
            {strings.instructor}
          </label>
          <select
            id="instructorId"
            name="instructorId"
            required
            defaultValue={course?.instructorId ?? instructors[0]?.id}
            className="input"
          >
            {instructors.map((instructor) => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="level" className="label">
            {strings.level}
          </label>
          <select id="level" name="level" defaultValue={course?.level ?? 'BEGINNER'} className="input">
            <option value="BEGINNER">{strings.beginner}</option>
            <option value="INTERMEDIATE">{strings.intermediate}</option>
            <option value="ADVANCED">{strings.advanced}</option>
          </select>
        </div>

        <div>
          <label htmlFor="language" className="label">
            {strings.language}
          </label>
          <select id="language" name="language" defaultValue={course?.language ?? 'so'} className="input">
            <option value="so">{strings.somali}</option>
            <option value="en">{strings.english}</option>
            <option value="ar">{strings.arabic}</option>
          </select>
        </div>

        <div>
          <label htmlFor="price" className="label">
            {strings.price}
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            step={100}
            defaultValue={course?.price ?? 0}
            className="input"
          />
          <p className="mt-1 text-xs text-ink-400">{strings.priceHint}</p>
        </div>

        <div>
          <label htmlFor="compareAtPrice" className="label">
            {strings.compareAt}
          </label>
          <input
            id="compareAtPrice"
            name="compareAtPrice"
            type="number"
            min={0}
            step={100}
            defaultValue={course?.compareAtPrice ?? ''}
            className="input"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="outcomes" className="label">
            {strings.outcomes}
          </label>
          <textarea
            id="outcomes"
            name="outcomes"
            rows={4}
            defaultValue={course?.outcomes.join('\n')}
            className="input resize-y"
          />
          <p className="mt-1 text-xs text-ink-400">{strings.listHint}</p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="requirements" className="label">
            {strings.requirements}
          </label>
          <textarea
            id="requirements"
            name="requirements"
            rows={3}
            defaultValue={course?.requirements.join('\n')}
            className="input resize-y"
          />
          <p className="mt-1 text-xs text-ink-400">{strings.listHint}</p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="tags" className="label">
            {strings.tags}
          </label>
          <textarea
            id="tags"
            name="tags"
            rows={2}
            defaultValue={course?.tags.join('\n')}
            className="input resize-y"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-5">
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="published"
            defaultChecked={course?.published ?? true}
            className="h-4 w-4 accent-brand-600"
          />
          {strings.published}
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={course?.featured ?? false}
            className="h-4 w-4 accent-brand-600"
          />
          {strings.featured}
        </label>
      </div>

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? strings.saving : strings.save}
      </button>
    </form>
  );
}
