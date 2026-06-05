export default function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-decor bg-white/60">
      <div className="mx-auto max-w-7xl px-4 py-10 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-gray-800">
          운산고등학교 공명프로젝트 과제
        </p>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          제작자 : 김은혜, 정수아, 차윤서, 김나희, 장유나, 박나연,{" "}
          <span className="text-gray-300">한나연</span>
        </p>
        <a
          href="mailto:keh8226@gmail.com"
          className="mt-2 inline-block text-sm text-brand-light transition hover:underline"
        >
          이메일 : keh8226@gmail.com
        </a>
      </div>
    </footer>
  );
}
