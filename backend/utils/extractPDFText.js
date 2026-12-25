import { PDFParse } from "pdf-parse"

const extractPdfText = async(buffer) => {
  const parser =  new PDFParse({
    data: buffer
  });

  try {
    const result = await parser.getText();


    return {
      text: result.text.trim(),
      totalPages: result.total
    };
  }finally{
    await parser.destroy();
  } 
}

export default extractPdfText