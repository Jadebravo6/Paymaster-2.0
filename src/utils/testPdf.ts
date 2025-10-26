import jsPDF from 'jspdf';

export const testSimplePDF = (): boolean => {
  try {
    console.log('Test de génération PDF simple...');
    
    // Créer un document PDF simple
    const doc = new jsPDF();
    
    // Ajouter du contenu de test
    doc.setFontSize(20);
    doc.setTextColor(44, 62, 80);
    doc.text('Test PDF Simple', 105, 30, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setTextColor(52, 73, 94);
    doc.text('Ceci est un test de génération PDF', 105, 50, { align: 'center' });
    doc.text('Si vous voyez ce PDF, la génération fonctionne !', 105, 65, { align: 'center' });
    
    // Ajouter la date
    const currentDate = new Date().toLocaleDateString('fr-FR');
    doc.text(`Test effectué le: ${currentDate}`, 105, 80, { align: 'center' });
    
    // Sauvegarder le PDF
    doc.save('test-pdf-simple.pdf');
    
    console.log('Test PDF simple réussi !');
    return true;
  } catch (error) {
    console.error('Erreur lors du test PDF simple:', error);
    return false;
  }
};
