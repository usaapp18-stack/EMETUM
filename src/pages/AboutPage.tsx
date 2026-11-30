import React from 'react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { SectionHeading } from '../components/ui/SectionHeading';
import { PrincipleItem } from '../components/ui/PrincipleItem';
import { Button } from '../components/ui/Button';
import { EmetumLogo } from '../components/brand/EmetumLogo';
import { CrystalBannerPattern } from '../components/visuals/CrystalBannerPattern';
import { PRINCIPLES } from '../data/products';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      {/* Hero / Positioning */}
      <SectionContainer paddingY="md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-8">
            <span className="text-xs font-semibold text-[#136045] mb-3 block">
              О компании · Практика с 2006 года
            </span>

            <h1 className="typo-h1 text-[#202623] tracking-tight text-balance">
              20 лет опыта для вашего бизнеса — от идеи до реализации.
            </h1>

            <div className="mt-6 sm:mt-8 space-y-4 typo-body-lg text-[#4B544F] max-w-3xl leading-relaxed">
              <p>
                EMETUM — это группа бизнес-IT специалистов, объединённая простым принципом: программный продукт ценен только тогда, когда приносит измеримый порядок в делах, процессах и деньгах.
              </p>
              <p>
                С 2006 года мы разрабатывали учётные, расчётные и аналитические решения исключительно для внутренних задач собственного бизнеса. Такой формат научил нас главному — отвечать за каждую цифру, делать отказоустойчивые системы и спокойные экраны для обычных сотрудников.
              </p>
              <p>
                В 2026 году мы объединили накопленный опыт и зрелую инженерную культуру под брендом EMETUM, чтобы предлагать надёжные программные решения другим компаниям — от адаптации готовых сервисов до систем полного цикла под заказ.
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center lg:justify-end items-center">
            <div className="p-4 sm:p-8 flex items-center justify-center">
              <EmetumLogo variant="vertical-color" size="xl" />
            </div>
          </div>
        </div>
      </SectionContainer>

      {/* Подход */}
      <section className="w-full bg-gradient-to-b from-[#F3F4F1] via-[#E7EAE4] to-[#F3F4F1] py-14 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold text-[#136045] mb-3 block">
                Как мы мыслим
              </span>
              <h2 className="typo-h2 text-[#202623] tracking-tight text-balance">
                Сложная математика внутри, спокойный экран снаружи.
              </h2>
            </div>

            <div className="lg:col-span-7 lg:pt-6">
              <p className="typo-body-lg text-[#4B544F] leading-relaxed">
                Хорошая рабочая программа бережёт время команды и деньги собственника с первого дня. Сотрудник вводит параметры заказа, смены или операции и сразу получает точный результат — без ручных формул и риска ошибиться в ячейке.
              </p>
              <p className="typo-body text-[#4B544F] mt-4 leading-relaxed">
                Мы не продаём шаблонные «коробки» с навязанными тарифами за ненужные модули: архитектура, правила проверок и условия всегда подбираются под реальные процессы конкретной компании.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Принципы разработки */}
      <SectionContainer paddingY="lg">
        <div className="mb-10 sm:mb-12">
          <SectionHeading
            title="Четыре принципа разработки"
            subtitle="Мы проектируем системы под живую экономику бизнеса, а не под список галочек в презентации."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {PRINCIPLES.map((principle) => (
            <PrincipleItem key={principle.number} principle={principle} />
          ))}
        </div>
      </SectionContainer>

      {/* Как строится запуск без остановки бизнеса */}
      <div className="w-full bg-gradient-to-b from-[#F3F4F1] via-[#E7EAE4] to-[#F3F4F1]">
        <SectionContainer paddingY="md">
          <div className="mb-8 sm:mb-10">
            <SectionHeading
              title="Запуск без остановки текущей работы"
              subtitle="Спокойный поэтапный порядок работы — от разбора таблиц до сопровождения команды."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-[#202623]/18 pt-6">
              <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block mb-2">
                01 · Погружение
              </span>
              <h3 className="typo-h4 text-[#202623] mb-2 font-bold">
                Разбор задачи без обязательств
              </h3>
              <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                Изучаем ваши процессы и точки потерь. Честно говорим, где достаточно адаптировать готовый сервис, а где нужна своя система.
              </p>
            </div>

            <div className="border-t border-[#202623]/18 pt-6">
              <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block mb-2">
                02 · Индивидуальность
              </span>
              <h3 className="typo-h4 text-[#202623] mb-2 font-bold">
                Архитектура и личные условия
              </h3>
              <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                Фиксируем состав работ, этапы и условия строго под масштаб и экономику вашей компании — без шаблонных тарифов.
              </p>
            </div>

            <div className="border-t border-[#202623]/18 pt-6">
              <span className="font-mono tabular-nums text-xs font-bold text-[#136045] block mb-2">
                03 · Запуск и опора
              </span>
              <h3 className="typo-h4 text-[#202623] mb-2 font-bold">
                Внедрение и прямая связь
              </h3>
              <p className="typo-body-sm text-[#4B544F] leading-relaxed">
                Запускаем систему без паралича операционки, обучаем сотрудников за один рабочий день и остаёмся на связи после старта.
              </p>
            </div>
          </div>
        </SectionContainer>
      </div>

      {/* CTA */}
      <SectionContainer paddingY="lg">
        <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-7 sm:p-10 bg-[#202623] text-[#F3F4F1] border border-[#151A17] border-t-2 border-t-[#197A59]">
          <CrystalBannerPattern variant="banner" />
          <div className="relative z-10 min-w-0">
            <span className="text-xs font-semibold text-[#54CFA3] mb-2 block">
              От идеи до реализации
            </span>
            <h3 className="typo-h3 text-[#F3F4F1] tracking-tight">
              Доверьте задачу команде с опытом в реальном бизнесе
            </h3>
            <p className="typo-body text-[#F3F4F1]/78 mt-2 max-w-2xl">
              Напишите нам — разберём ваш процесс, покажем готовые разработки или предложим решение под правила вашей компании.
            </p>
          </div>
          <div className="relative z-10 shrink-0 flex flex-col items-start sm:items-end gap-5 max-w-full">
            <EmetumLogo
              variant="vertical-light"
              size="sm"
              className="opacity-90"
            />
            <span className="btn-glow-cyan w-full sm:w-auto">
              <Button
                variant="primary"
                size="md"
                href="/contacts"
                onNavigate={onNavigate}
                className="w-full sm:w-auto"
              >
                Обсудить вашу задачу →
              </Button>
            </span>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
};
