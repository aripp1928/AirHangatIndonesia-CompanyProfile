import { assetUrl } from '../../utils/assetUrl.js';
import Button from '../ui/Button.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { useContent } from '../../hooks/useContent.js';
import { valueIconMap } from '../../utils/icons.js';

export default function AboutPreview() {
  const { state } = useContent();
  const { about } = state;

  return (
    <section className="section about-preview">
      <div className="container about-preview__grid">
        <div className="about-collage" data-reveal>
          <span className="about-collage__dots" aria-hidden="true" />
          <div className="about-collage__main">
            <img src={assetUrl(about.imageMain)} alt="Tim AHI memasang solar water heater" loading="lazy" />
          </div>
          <div className="about-collage__secondary">
            <img src={assetUrl(about.imageSecondary)} alt="Instalasi water heater di atap rumah" loading="lazy" />
          </div>
          <div className="about-collage__badge">
            <strong>12+</strong>
            <span>
              Tahun
              <br />
              pengalaman
            </span>
          </div>
          <div className="about-collage__tag">
            <span className="pulse-dot" aria-hidden="true" />
            #NgangetinNyegerin
          </div>
        </div>

        <div className="about-preview__content">
          <SectionHeading
            eyebrow={about.eyebrow}
            title={about.title}
            accent={about.titleAccent}
            description={about.intro}
          />
          <p className="about-preview__body" data-reveal>
            {about.body.split('\n\n')[0]}
          </p>
          <div className="value-grid">
            {about.values.slice(0, 4).map((value, index) => {
              const Icon = valueIconMap[value.icon] ?? valueIconMap.sparkles;
              return (
                <div
                  className="value-item"
                  key={value.title}
                  data-reveal
                  style={{ '--delay': `${index * 70}ms` }}
                >
                  <span className="value-item__icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{value.title}</h3>
                    <p>{value.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div data-reveal>
            <Button to="/tentang-kami" variant="dark" arrow>
              Kenali AHI lebih dekat
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
