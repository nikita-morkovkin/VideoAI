'use client';

import { Button } from '@/components/ui/Button';
import { templateRegistry } from '@videoai/templates';
import { useMemo, useState } from 'react';
import TemplateCard from './TemplateCard';

const ALL_CATEGORIES = 'Все';

const TemplateCatalog = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES);

  const templates = useMemo(() => templateRegistry.getMetadataList(), []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(templates.map((item) => item.category)));

    return [ALL_CATEGORIES, ...unique];
  }, [templates]);

  const visibleTemplates = useMemo(() => {
    if (selectedCategory === ALL_CATEGORIES) {
      return templates;
    }

    return templates.filter((item) => item.category === selectedCategory);
  }, [templates, selectedCategory]);

  const handleSelectCategory = (category: string): (() => void) => {
    return () => {
      setSelectedCategory(category);
    };
  };

  return (
    <section className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-8 sm:px-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Библиотека видеошаблонов
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Выберите шаблон, настройте тексты, цвета, медиафайлы и порядок сцен, а затем запустите
          фоновый рендер в MP4.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          const buttonVariant = isSelected ? 'default' : 'outline';

          return (
            <Button
              key={category}
              type="button"
              size="sm"
              variant={buttonVariant}
              onClick={handleSelectCategory(category)}
            >
              {category}
            </Button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visibleTemplates.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>
    </section>
  );
};

export default TemplateCatalog;
