export function buildStorageKey(dto: {
  artist: string;
  clientName: string;
  clientPhone: string;
  flowType: 'walkin' | 'appointment';
}) {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const normalize = (str: string) =>
    str
      .toLowerCase()
      .normalize("NFD")                // separa letras e acentos
      .replace(/[\u0300-\u036f]/g, "") // remove acentos (ã -> a, é -> e)
      .trim()
      .replace(/\s+/g, '-')            // troca espaços por -
      .replace(/[^a-z0-9-]/g, '');     // remove caracteres estranhos

  const artist = normalize(dto.artist);
  const clientName = normalize(dto.clientName);
  const phone = dto.clientPhone.replace(/\s+/g, '');
  const type = dto.flowType;

  return `${today}/${artist}/${clientName}_${phone}_${type}.pdf`;
}
