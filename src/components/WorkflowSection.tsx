import { WORKFLOW_STEPS } from "../data/siteData";

export default function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="overflow-hidden border-t border-[#DCE5F2] bg-white py-14 scroll-mt-20 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-3 border-b border-[#DCE5F2] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#1D56FF]">
              خطوات العمل
            </p>
            <h2 className="mt-2 font-display text-balance text-2xl font-bold text-[#06122B] sm:text-[1.75rem]">
              من الفكرة إلى التسليم بخطوات واضحة
            </h2>
          </div>
          <p className="text-sm text-[#3D5275]">
            مسار عمل بسيط ومباشر يضمن وضوح التكلفة والنتيجة في كل مرحلة.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WORKFLOW_STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col justify-between rounded-xl border border-[#DCE5F2] bg-[#FAFBFD] p-5"
            >
              <div>
                <div className="font-display text-sm font-bold tabular-nums text-[#1D56FF]">
                  {step.number}
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-[#06122B]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3D5275]">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
