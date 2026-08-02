import { ImageResponse } from 'next/og';

export const alt = 'The Receipt She Never Got';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * The social card, generated at build time so there is no binary asset to keep
 * in sync with the copy. Deliberately plain: the piece itself does the work.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#09090B',
          backgroundImage:
            'radial-gradient(circle at 50% 44%, rgba(244,194,194,0.10), rgba(9,9,11,0) 62%)',
          padding: '0 96px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 12,
            textTransform: 'uppercase',
            color: '#E6C78B',
          }}
        >
          For my sister
        </div>

        <div
          style={{
            marginTop: 44,
            fontSize: 82,
            lineHeight: 1.15,
            color: '#FAFAFA',
            letterSpacing: -1,
          }}
        >
          The Receipt She Never Got
        </div>

        <div
          style={{
            marginTop: 54,
            width: 120,
            height: 1,
            background: 'rgba(230,199,139,0.45)',
          }}
        />

        <div
          style={{
            marginTop: 54,
            fontSize: 30,
            lineHeight: 1.5,
            color: '#A1A1AA',
            maxWidth: 820,
          }}
        >
          Some debts can never be repaid. But they deserve to be remembered.
        </div>
      </div>
    ),
    size
  );
}
