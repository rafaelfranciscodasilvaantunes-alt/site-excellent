var e=`# Diretoria

## O que você vê

A diretoria vê todas as obras da construtora. Na tela **Todas as obras** aparecem a fase, a situação e os avisos de cada uma. Ao abrir uma obra, os principais atalhos ficam juntos:

- **Relatório da semana:** o resumo do andamento.
- **Relatórios:** monte, baixe e agende relatórios.
- **Orçado × realizado:** custo por etapa e desvio.
- **Orçado × comprometido:** inclui as compras já aprovadas.
- **Orçamento profissional:** itens, revisões e comparação.
- **Compras:** aprovar exceções, valores acima do limite e cotação única.
- **Montagem em campo:** aprovar ou recusar custos lançados pela equipe.
- **Documentos das equipes:** documentos e vencimentos.
- **Quem acompanha esta obra** e **Modelos do que o cliente vê:** o que cada cliente pode ver.

![A obra aberta pela diretoria](imagens/diretoria-obra.webp)

## O seu dia a dia, passo a passo

### Criar uma obra e escolher a remuneração

1. Na tela **Todas as obras**, toque em **Nova obra**.
2. Preencha o nome da obra e a cidade.
3. Escolha como a construtora é remunerada: **preço fechado**, **custo + percentual**, **custo + valor fixo**, **por metro quadrado** ou **mão de obra**.
4. Confira a simulação. Ela mostra, de cada R$\xA0100\xA0mil, quanto é custo, imposto e remuneração.
5. Toque em **Criar obra**.

Para mudar depois, abra a obra e toque em **Como a empresa é remunerada**.

### Acompanhar custos

1. Abra a obra e toque em **Orçado × realizado**.
2. Veja, por etapa, o orçado, o realizado e o desvio.
3. Use **Orçado × comprometido** para somar também as compras já aprovadas.

O realizado só conta lançamentos aprovados. As notas fiscais lançadas pela equipe entram no centro de custo e na etapa escolhidos na hora do lançamento.

### Aprovar compras e custos

1. Em **Compras**, abra a compra que está **Aguardando aprovação**.
2. Compare preço, prazo e forma de pagamento e escolha o fornecedor.
3. Toque em **Aprovar** ou escreva o motivo e toque em **Recusar**.
4. Em **Montagem em campo**, aprove ou recuse cada custo lançado.

Quem pediu não aprova o próprio pedido. Quando há só uma cotação ou o valor passa do limite do gestor, quem decide é a diretoria.

### Montar um relatório

1. Abra a obra e toque em **Relatórios**.
2. Em **1. O que entra**, escolha o período, as seções e as fotos.
3. Confira a **Prévia** ao lado.
4. Em **2. Salvar e exportar**, dê um nome e toque em **Salvar modelo**. Depois, toque em **PDF (página para imprimir)** ou **Baixar planilha (.xlsx)**.
5. Em **3. Receber por e-mail**, escolha o dia da semana, a hora e para quem vai.

Use **Ver como o e-mail chega** para conferir o resultado antes de agendar.

![Monte o seu relatório](imagens/diretoria-relatorios.webp)

### Como escolher o que cada cliente vê

O cliente começa sem ver nada. Só a diretoria libera o que ele vê, e cada mudança fica registrada.

**Os modelos.** Um modelo é uma lista pronta do que o cliente vê: avanço e cronograma, diário, fotos, pendências, compras e materiais, notas fiscais, custos, medições e relatórios. Já vêm prontos, por exemplo, **Dono da obra, preço fechado**, **Administração por percentual**, **Administração por valor fixo**, e **Gerenciamento**. Para um fornecedor que acompanha a obra, crie um modelo seu, como **Fornecedor parceiro**.

1. Abra uma obra e toque em **Modelos do que o cliente vê**.
2. Para mudar um modelo, toque em **Editar**, ajuste cada item e salve. A mudança vale para todos os clientes que usam esse modelo.
3. Para criar um modelo, use **Criar modelo novo**. Ele começa todo fechado: o cliente não vê nada até você liberar.
4. Antes de salvar, confira o quadro **"Antes de salvar: o que o cliente vai ver"**.

Cada modelo mostra quantos clientes e obras o usam. Só dá para excluir um modelo que não está em uso.

![Modelos do que o cliente vê](imagens/diretoria-modelos.webp)

**Dar acesso a um cliente.**

1. Abra a obra e toque em **Quem acompanha esta obra**.
2. Toque em **Dar acesso a um cliente**.
3. Escolha o cliente e, em **O que ele vê**, escolha o modelo.
4. Toque em **Salvar acesso**.

Para tirar o acesso, abra o cartão do cliente e toque em **Tirar acesso**. O sistema pede confirmação.

![Dar acesso a um cliente](imagens/diretoria-dar-acesso.webp)

**Ajustar só nesta obra.** Às vezes um cliente precisa ver um pouco mais, ou menos, só numa obra.

1. Em **Quem acompanha esta obra**, toque em **Ver e ajustar** no cartão do cliente.
2. Na tabela, mude o item que quiser. A coluna **De onde vem** mostra **Do modelo** ou **Ajustado nesta obra**.
3. Para desfazer, toque em **Voltar ao modelo** ao lado do item.

O ajuste vale só para esse cliente nessa obra. O modelo e as outras obras continuam iguais. O quadro **"O que ele vê hoje"** resume o resultado.

![Ver e ajustar: o que vem do modelo e o que foi ajustado nesta obra](imagens/diretoria-ajustar.webp)

**O histórico.** No fim da tela **Quem acompanha esta obra**, o **Histórico** mostra quem mudou o quê e quando: acesso dado ou tirado, troca de modelo e cada ajuste. Nada é apagado dessa lista.

![O histórico de quem mudou o quê](imagens/diretoria-historico.webp)

## Dúvidas comuns

- **O cliente diz que não vê nada.** Confira em **Quem acompanha esta obra** se ele tem acesso e qual modelo está usando. Sem modelo, ele vê só o aviso "a construtora ainda não liberou".
- **Mudei o modelo e outro cliente também mudou.** O modelo vale para todos que o usam. Para mudar só um cliente numa obra, use **Ver e ajustar**.
- **As notas fiscais não aparecem para o cliente.** Elas só aparecem quando **Compras e materiais** está com fornecedor e valores.
- **Quero ver a obra como o cliente.** Entre com um **usuário cliente de teste** daquela obra (convide um e-mail de teste como cliente). Ele vê exatamente o que o modelo libera.
`;export{e as default};