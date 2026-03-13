# Formato dos Arquivos de Música

## Nome do Arquivo

O nome do arquivo deve seguir o padrão:
```
titulo - artista.txt
```

**Exemplos:**
- `imperfeito - Seven Plus e Rayssa Andreoli.txt`
- `oceans - Hillsong United.txt`
- `teu amor - central 3.txt`

Se o artista for desconhecido, basta usar só o título:
```
musica qualquer.txt
```

## Conteúdo do Arquivo

Apenas seções e letras. Use `[secao]` para marcar cada parte da música:

```
[secao] Verso 1
Primeira linha
Segunda linha
Terceira linha

[secao] Refrão
Linha do refrão
Outra linha

[secao] Verso 2
Mais letras aqui

[secao] Ponte
Letra da ponte
```

**Tipos comuns de seção:**
- Verso 1, Verso 2, Verso 3...
- Refrão
- Pré-Refrão
- Ponte
- Intro
- Final

## Como Criar Uma Nova Música

1. Copie a letra da música para um bloco de notas
2. Adicione `[secao] Nome da Seção` antes de cada parte
3. Salve com o nome: `titulo - artista.txt`
4. Faça upload no sistema
