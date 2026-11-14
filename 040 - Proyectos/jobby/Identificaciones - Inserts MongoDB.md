---
estado: seed
tags:
  - type/project
created: 2026-04-13
updated: 2026-04-20
---


```javascript
db.identification_types.insertMany([
  {
    _id: 11,
    dian_code: 11,
    name: "Registro Civil",
    abbreviation: "RC",
    min_length: 10,
    max_length: 11,
    expression: "^\\d+$",
    allow_characters: ["numbers"]
  },
  {
    _id: 12,
    dian_code: 12,
    name: "Tarjeta de Identidad",
    abbreviation: "TI",
    min_length: 10,
    max_length: 11,
    expression: "^\\d+$",
    allow_characters: ["numbers"]
  },
  {
    _id: 13,
    dian_code: 13,
    name: "Cédula de Ciudadanía",
    abbreviation: "CC",
    min_length: 3,
    max_length: 10,
    expression: "^\\d+$",
    allow_characters: ["numbers"]
  },
  {
    _id: 21,
    dian_code: 21,
    name: "Tarjeta de Extranjería",
    abbreviation: "TE",
    min_length: 3,
    max_length: 10,
    expression: "^[a-zA-Z0-9]+$",
    allow_characters: ["numbers", "letters"]
  },
  {
    _id: 22,
    dian_code: 22,
    name: "Cédula de Extranjería",
    abbreviation: "CE",
    min_length: 3,
    max_length: 10,
    expression: "^[a-zA-Z0-9]+$",
    allow_characters: ["numbers", "letters"]
  },
  {
    _id: 31,
    dian_code: 31,
    name: "NIT",
    abbreviation: "NIT",
    min_length: 5,
    max_length: 10,
    expression: "^\\d+$",
    allow_characters: ["numbers"]
  },
  {
    _id: 41,
    dian_code: 41,
    name: "Pasaporte",
    abbreviation: "PP",
    min_length: 3,
    max_length: 20,
    expression: "^[a-zA-Z0-9]+$",
    allow_characters: ["numbers", "letters"]
  },
  {
    _id: 42,
    dian_code: 42,
    name: "Doc. Ident. Extranjero",
    abbreviation: "DIE",
    min_length: 3,
    max_length: 20,
    expression: "^[a-zA-Z0-9]+$",
    allow_characters: ["numbers", "letters"]
  },
  {
    _id: 47,
    dian_code: 47,
    name: "PEP / PPT",
    abbreviation: "PEP",
    min_length: 3,
    max_length: 10,
    expression: "^[a-zA-Z0-9]+$",
    allow_characters: ["numbers", "letters"]
  },
  {
    _id: 50,
    dian_code: 50,
    name: "NIT de otro país",
    abbreviation: "NIE",
    min_length: 3,
    max_length: 20,
    expression: "^[a-zA-Z0-9]+$",
    allow_characters: ["numbers", "letters"]
  },
  {
    _id: 91,
    dian_code: 91,
    name: "NUIP",
    abbreviation: "NUIP",
    min_length: 10,
    max_length: 10,
    expression: "^\\d+$",
    allow_characters: ["numbers"]
  }
])
```
