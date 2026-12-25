import { CONTENT_STATUS_OPTIONS } from '../../../domain/content.js';
import Field from './Field.jsx';
import Toggle from './Toggle.jsx';

/**
 * Shared status editor for CMS forms.
 * Users without publish permission only see Draf/Arsip, plus the
 * "ajukan untuk ditinjau" switch — the service enforces the same rule.
 */
export default function StatusFields({
  idPrefix = 'status',
  status,
  publishAt = '',
  submittedForReview = false,
  canPublish,
  onStatusChange,
  onPublishAtChange,
  onSubmittedChange,
  error,
}) {
  const options = canPublish
    ? CONTENT_STATUS_OPTIONS
    : CONTENT_STATUS_OPTIONS.filter(
        (option) => option.value === 'draft' || option.value === 'archived',
      );

  return (
    <>
      <Field
        label="Status konten"
        htmlFor={`${idPrefix}-status`}
        error={error}
        hint={
          canPublish
            ? 'Terjadwal tampil otomatis setelah tanggal publikasi tercapai.'
            : 'Editor menyimpan draf dan mengajukannya — publikasi dilakukan Admin.'
        }
      >
        <select
          id={`${idPrefix}-status`}
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      {canPublish && status === 'scheduled' ? (
        <Field
          label="Tanggal & jam publikasi"
          htmlFor={`${idPrefix}-publish-at`}
          required
          error={error}
          hint="Konten otomatis tampil di situs setelah waktu ini."
        >
          <input
            id={`${idPrefix}-publish-at`}
            type="datetime-local"
            value={publishAt}
            onChange={(event) => onPublishAtChange?.(event.target.value)}
          />
        </Field>
      ) : null}

      {!canPublish && status === 'draft' ? (
        <div className="form-field form-field--full">
          <Toggle
            id={`${idPrefix}-submitted`}
            checked={submittedForReview}
            onChange={onSubmittedChange}
            label="Ajukan untuk ditinjau Admin"
            description="Admin akan menerima draf ini pada antrean peninjauan dashboard dan dapat menerbitkannya."
          />
        </div>
      ) : null}
    </>
  );
}
