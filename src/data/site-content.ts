/**
 * Sitenin varsayılan içerikleri. Bir bölüm panelden ilk kez kaydedilene kadar
 * burada yazanlar gösterilir; kaydedildikten sonra paneldeki içerik geçerlidir.
 *
 * Başlıklarda: yeni satır = alt satır, *yıldız arası* = altın rengi vurgu.
 * Uzun metinlerde: boş satır = yeni paragraf.
 */
export interface Photo {
	src: string;
	alt: string;
	/** Panelden yüklenen fotoğrafın piksel genişliği. */
	width?: number;
	/** Panelde seçilen odak noktası, 0-1 arası. */
	focus?: { x: number; y: number };
}

export interface Product {
	title: string;
	slug: string;
	category: string;
	image: Photo;
	gallery: Photo[];
	colors: string[];
	/** Aşağıdaki üç alan sonradan eklendi; eski kayıtlarda bulunmayabilir. */
	dimensions?: string;
	material?: string;
	minOrder?: string;
	summary: string;
	text: string;
	visible: boolean;
}

export const siteContent = {
	homePage: {
		slides: [
			{ title: 'Kırmızı takı kutusu', image: { src: '/images/hero/parsbox-red-taki-kutusu.webp', alt: 'Krem kumaş üzerinde altın takı seti bulunan kırmızı çekmeceli takı kutusu' } as Photo },
			{ title: 'Pudra pembe takı kutusu', image: { src: '/images/hero/parsbox-pudra-pembe-taki-kutusu.webp', alt: 'Krem kumaş üzerinde altın takı seti bulunan pudra pembe çekmeceli takı kutusu' } as Photo },
			{ title: 'Beyaz takı kutusu', image: { src: '/images/hero/parsbox-beyaz-taki-kutusu.webp', alt: 'Krem kumaş üzerinde altın takı seti bulunan beyaz çekmeceli takı kutusu' } as Photo },
			{ title: 'Mor takı kutusu', image: { src: '/images/hero/parsbox-mor-taki-kutusu.webp', alt: 'Krem kumaş üzerinde altın takı seti bulunan mor çekmeceli takı kutusu' } as Photo },
		],
		intro: {
			label: 'Markanıza Özel Takı Kutuları',
			title: 'HER MARKA İÇİN ÖZEL ÜRETİM',
			text: `PARSBOX olarak, takı sunumunun marka deneyiminin önemli bir parçası olduğuna inanıyoruz. Kuyumcular, takı markaları ve profesyonel işletmeler için markaya özel takı kutuları tasarlıyor ve üretiyoruz.

Üretim anlayışımızın merkezinde esneklik bulunuyor. Geleneksel ambalaj üretiminde karşılaşılan yüksek minimum sipariş adetlerine alternatif olarak, ihtiyaçlarınıza uygun daha düşük adetlerde özel üretim imkânı sunuyoruz.

Markanızın kimliğine uygun renk seçenekleri, kişiye özel tasarımlar ve logo uygulamalarıyla kutularınızı farklılaştırıyoruz. 3D baskı teknolojisi sayesinde tasarım ve üretim süreçlerini daha esnek, kontrollü ve erişilebilir hale getiriyoruz.

İster butik bir takı markası olun ister yüksek adetli üretim yapan bir işletme; PARSBOX olarak markanızın ihtiyaçlarına uygun, estetik ve özgün takı kutusu çözümleri sunuyoruz.`,
		},
		reasons: {
			title: "TAKI KUTULARINDA NEDEN PARSBOX'U TERCİH ETMELİSİNİZ?",
			items: [
				{ title: 'Düşük Adetli Üretim', text: 'Yüksek minimum sipariş zorunluluğu olmadan, ihtiyacınıza uygun adetlerde üretim imkânı.' },
				{ title: 'Markanıza Özel Tasarım', text: 'Firmanızın ismine, marka kimliğine ve beklentilerinize uygun özgün kutu tasarımları.' },
				{ title: 'Kişiye Özel Renk Seçenekleri', text: 'Geniş renk alternatifleriyle markanızın tarzına uygun üretim çözümleri.' },
				{ title: 'Logo ve Marka Uygulaması', text: 'Takı kutularınızda firmanızın logosuna ve kurumsal kimliğine yer verme imkânı.' },
				{ title: 'Esnek Üretim Teknolojisi', text: '3D baskı teknolojisi sayesinde farklı tasarım, renk ve üretim taleplerine uyum sağlayan çözümler.' },
				{ title: 'Doğrudan Üreticiden Çözüm', text: 'Tasarım ve üretim süreçlerini doğrudan yöneterek ihtiyaçlarınıza özel, esnek üretim yaklaşımı.' },
			],
		},
		colors: {
			kicker: 'RENK KOLEKSİYONU',
			title: 'Zarif Renk Seçenekleri',
			text: 'Her stile uyum sağlayan, özenle seçilmiş renk paleti.',
			photos: [
				{ src: '/images/products/color-collection/cikolata-kahvesi-taki-kutulari.webp', alt: 'Çikolata kahvesi tonlarında PARSBOX takı kutuları' },
				{ src: '/images/products/color-collection/beyaz-altin-taki-duzeni.webp', alt: 'Altın takılar için beyaz PARSBOX sunum kutusu' },
				{ src: '/images/products/color-collection/kirmizi-altin-taki-seti.webp', alt: 'Altın takı setiyle kırmızı PARSBOX kutusu' },
				{ src: '/images/products/color-collection/lila-taki-kutularinda-altin-set.webp', alt: 'Altın takı setiyle lila PARSBOX kutusu' },
			] as Photo[],
		},
		process: {
			title: 'Sipariş Sürecimiz',
			text: 'Siparişiniz, seçimden teslimata kadar özenle yönetilir.',
			steps: [
				{ title: 'Ürün Seçimi', text: 'Model, ölçü ve renginizi belirleyin.' },
				{ title: 'Sipariş Oluşturma', text: 'Adet ve özel taleplerinizi bizimle paylaşın.' },
				{ title: 'Üretim', text: 'Siparişiniz, yüksek kalite standartlarında üretilir.' },
				{ title: 'Teslimat', text: 'Hazırlanan siparişiniz güvenle adresinize ulaştırılır.' },
			],
		},
		contact: {
			title: 'Markanız İçin Birlikte Üretelim.',
			text: 'Takı koleksiyonunuza özel kutu çözümleri, üretim süreçleri ve kurumsal siparişleriniz için bize ulaşın. Size en uygun çözümü birlikte planlayalım.',
		},
	},

	homeCollection: {
		kicker: 'ÜRÜN KOLEKSİYONU',
		title: 'Kutu Koleksiyonumuz',
		text: 'Farklı renk ve tasarımlarla, her stile uyum sağlayan özel takı kutuları.',
		cards: [
			{ title: 'Markanıza Özel Tasarım', image: { src: '/images/products/customizer/source-clean.webp', alt: 'AYLİN baskılı özel tasarım PARSBOX takı kutusu' } as Photo, link: '/urunler/', visible: true },
			{ title: 'Çikolata Kahvesi Kutu', image: { src: '/images/products/color-collection/cikolata-kahvesi-taki-kutulari.webp', alt: 'Çikolata kahvesi PARSBOX takı kutusu ve altın takı seti' } as Photo, link: '/urunler/', visible: true },
			{ title: 'Kırmızı Takı Kutusu', image: { src: '/images/products/color-collection/kirmizi-altin-taki-seti.webp', alt: 'Kırmızı PARSBOX kutuda altın takı seti' } as Photo, link: '/urunler/', visible: true },
			{ title: 'Beyaz Takı Kutusu', image: { src: '/images/products/color-collection/beyaz-altin-taki-duzeni.webp', alt: 'Beyaz PARSBOX kutusunda altın takı düzeni' } as Photo, link: '/urunler/', visible: true },
			{ title: 'Kutu Tasarımı', image: { src: '/images/products/color-collection/cikolata-kahvesi-taki-kutulari.webp', alt: 'Açık ve kapalı AYLİN baskılı kahverengi PARSBOX kutusu' } as Photo, link: '/urunler/', visible: true },
			{ title: 'Lila Set Kutusu', image: { src: '/images/products/color-collection/lila-taki-kutularinda-altin-set.webp', alt: 'Açık ve kapalı AYLİN baskılı Lila PARSBOX kutusu' } as Photo, link: '/urunler/', visible: true },
		],
	},

	products: { items: [] as Product[] },

	catalogPage: {
		script: 'Konseptimiz',
		title: 'ÖZGÜN TASARIM, ESNEK ÜRETİM',
		lead: 'PARSBOX ürün koleksiyonu; takı markaları ve kuyumcular için markaya özel tasarlanabilen, farklı renk ve kutu formlarında takı kutusu çözümlerini bir araya getirir.',
		text: 'Takı kutusunu yalnızca ürünü taşıyan bir ambalaj olarak değil, markanızın müşteriye sunduğu deneyimin tamamlayıcı bir parçası olarak görüyoruz. 3D baskı teknolojisiyle şekillenen üretim yaklaşımımız; kutu formu, renk, logo uygulaması ve tasarım detaylarında esneklik sağlar. Geleneksel ambalaj üretiminde karşılaşılan yüksek minimum sipariş adetlerine alternatif olarak daha esnek miktarlarda üretim planlaması yapıyor; yüzük, küpe, kolye, bileklik ve set sunumları için ihtiyaçlarınıza uygun çözümler geliştiriyoruz. Her talebi ürünün formunu ve markanızın görsel kimliğini dikkate alarak değerlendiriyoruz.',
		// Anahtarlar sabittir: menüdeki bağlantılar /urunler/#kategori-<anahtar> adresine gider.
		categories: {
			yuzuk: { title: 'Yüzük Kutuları', text: 'Tekli yüzük sunumları ve özel koleksiyonlar için markanıza uygun kutu çözümleri.', image: { src: '/images/products/catalog/yuzuk-kutulari.webp', alt: 'Yüzük Kutuları ürün fotoğrafı' } as Photo },
			kupe: { title: 'Küpe Kutuları', text: 'Küpe tasarımlarınızı tamamlayan, sade ve özenli sunum seçenekleri.', image: { src: '/images/products/catalog/kupe-kutulari.webp', alt: 'Küpe Kutuları ürün fotoğrafı' } as Photo },
			kolye: { title: 'Kolye Kutuları', text: 'Kolye ve kolye ucu koleksiyonları için farklı form ve renk alternatifleri.', image: { src: '/images/products/catalog/kolye-kutulari.webp', alt: 'Kolye Kutuları ürün fotoğrafı' } as Photo },
			bileklik: { title: 'Bileklik Kutuları', text: 'Bileklik ve bilezik sunumuna yönelik estetik, kullanışlı kutu tasarımları.', image: { src: '/images/products/catalog/bileklik-kutulari.webp', alt: 'Bileklik Kutuları ürün fotoğrafı' } as Photo },
			set: { title: 'Set ve Çok Amaçlı Kutular', text: 'Birden fazla takıyı bir arada sunmak isteyen markalar için bütünlüklü çözümler.', image: { src: '/images/products/catalog/set-cok-amacli-gecici.webp', alt: 'Set ve Çok Amaçlı Kutular ürün fotoğrafı' } as Photo },
		},
	},

	aboutPage: {
		hero: {
			title: 'İlk izlenim,\n*özenle başlar.*',
			lead: 'Takı kutusu, bir ürünün sunumunda küçük görünen ama hissi belirleyen bir detaydır. PARSBOX olarak bu ilk karşılaşmayı, markanızın değerini yansıtan bir deneyime dönüştürmek için çalışıyoruz.',
			text: 'Takı markaları ve kuyumcular için 3D baskı teknolojisiyle kutu çözümleri geliştiriyoruz. Markanıza uygun renk, logo ve model seçeneklerini; ihtiyaç duyduğunuz sipariş miktarıyla birlikte değerlendirerek daha esnek bir üretim yaklaşımı sunuyoruz.',
			image: { src: '/images/hero/parsbox-pudra-pembe-taki-kutusu.webp', alt: 'Pudra pembe PARSBOX takı kutusu ve içinde sergilenen takı seti' } as Photo,
		},
		story: {
			title: 'Her marka,\n*kendi sunum dilini* taşır.',
			text: `Bir takı kutusu yalnızca ürünü korumaz; müşterinizin markanızla kurduğu ilk fiziksel teması da tamamlar. Bu nedenle tasarımın, rengin ve küçük ayrıntıların bir bütün olarak düşünülmesi gerektiğine inanıyoruz.

PARSBOX'ta süreci ihtiyaçlarınızı dinleyerek başlatıyoruz. Kutu modelini, renk seçimini ve logo uygulamasını birlikte netleştiriyor; seçtiğiniz çözüme uygun üretim planını oluşturuyoruz. Amacımız, her ölçekteki takı markasının kendi kimliğini yansıtan bir sunuma ulaşabilmesine yardımcı olmak.`,
		},
		principles: {
			title: 'İhtiyacınıza göre\n*şekillenen çözümler.*',
			items: [
				{ title: 'Markaya özel tasarım', text: 'Renk, logo ve kutu modeli tercihlerinizi markanızın sunum diliyle uyumlu hale getiriyoruz.' },
				{ title: 'Esnek üretim yaklaşımı', text: 'Yüksek adet zorunluluğuna bağlı kalmadan, ihtiyacınıza uygun üretim seçeneklerini birlikte değerlendiriyoruz.' },
				{ title: 'Modern üretim', text: '3D baskı teknolojisiyle farklı tasarım ve renk seçeneklerini üretime taşıyoruz.' },
			],
		},
		cta: {
			title: 'Markanız için\n*doğru kutuyu* birlikte bulalım.',
			text: 'İhtiyacınızı ve fikrinizi paylaşın; size uygun kutu seçeneklerini birlikte değerlendirelim.',
		},
	},

	corporatePage: {
		hero: {
			title: 'Markanızın sunumuna\n*özel çözümler.*',
			lead: 'Takı kutusu, müşterinizin markanızla kurduğu ilk fiziksel temasın bir parçasıdır. PARSBOX olarak bu teması; markanıza uygun renk, tasarım ve üretim seçenekleriyle tamamlamanıza yardımcı oluyoruz.',
			text: 'Takı markaları, kuyumcular, butik işletmeler ve profesyonel alıcılar için 3D baskı teknolojisiyle takı kutuları üretiyoruz. Amacımız, her işletmenin kendi marka kimliğini yansıtan bir kutu seçeneğine ulaşabilmesini sağlamak; ürün türünden renk tercihine, logo kullanımından sipariş miktarına kadar farklı ihtiyaçları tek tek değerlendirmek.',
		},
		story: {
			title: 'Standart çözümler yerine,\n*markanıza göre şekillenen*\nbir üretim anlayışı.',
			text: `Geleneksel ambalaj üretiminde logo baskısı veya özel tasarım talepleri çoğu zaman yüksek minimum sipariş adetleriyle birlikte sunulur. Bu durum, sınırlı sayıda ürün hazırlayan ya da yeni bir koleksiyonla yola çıkan markaların kendi kimliğine uygun ambalajlara ulaşmasını güçleştirebilir.

PARSBOX'ta 3D baskı teknolojisini, farklı model ve kişiselleştirme taleplerini daha esnek biçimde değerlendirebilmek için kullanıyoruz. Üretim yaklaşımımız; her marka için aynı modeli veya aynı sipariş miktarını önermek yerine, kutunun kullanım amacını ve projenin kapsamını anlamaya dayanır. Sipariş miktarı ve üretim planı, seçilen kutu modeline ve talebin detaylarına göre birlikte değerlendirilir.

Bu yaklaşım, küçük ölçekli işletmelerin de marka adına ve görsel kimliğine uygun kutu seçeneklerini değerlendirebilmesine; daha yüksek adetlerde çalışan işletmelerin ise koleksiyon ve ürün gruplarını kendi ihtiyaçlarına göre planlayabilmesine yardımcı olur.`,
		},
		solutions: {
			title: 'İhtiyacınızın her\n*detayını düşünüyoruz.*',
			items: [
				{ label: '01 / ÜRÜN VE MODEL', title: 'Ürününüze uygun kutu seçimi', text: 'Yüzük, küpe, kolye, bileklik ve takı setleri için farklı kutu çözümleri sunuyoruz. Çekmeceli, kapaklı, yuvarlak veya set kutusu gibi alternatifleri; takınızın ölçüsüne, sunum biçimine ve kullanım amacına göre birlikte değerlendiriyoruz. Böylece kutu yalnızca ürünü taşıyan bir ambalaj değil, takının sunumunu tamamlayan bir parça hâline geliyor.' },
				{ label: '02 / RENK VE MARKA KİMLİĞİ', title: 'Markanıza ait bir görünüm', text: 'Kutu rengini, logo kullanımını ve tasarım detaylarını markanızın görsel diliyle uyumlu olacak şekilde planlıyoruz. Sade ve zamansız tonlardan daha belirgin renklere kadar farklı seçenekleri değerlendiriyor; firma adınızın veya logonuzun kutu üzerinde nasıl konumlanacağını ihtiyaçlarınıza göre ele alıyoruz.' },
				{ label: '03 / ESNEK ÜRETİM', title: 'İhtiyaca göre planlanan adetler', text: 'Özel logolu ambalajlarda karşılaşılan yüksek minimum sipariş miktarları, küçük ve gelişmekte olan markalar için zorlayıcı olabilir. PARSBOX, 3D baskı teknolojisinin sağladığı üretim esnekliğiyle sipariş miktarını ürün modeline ve projenin kapsamına göre değerlendirmeyi amaçlar. Böylece ihtiyacınızdan fazla stok oluşturmak yerine, işletmenizin planına uygun bir üretim seçeneğini birlikte belirleyebiliriz.' },
			],
		},
		families: {
			title: 'Birbirinden farklı ürünler,\n*aynı özenli yaklaşım.*',
			text: 'Yüzükten takı setlerine kadar farklı ürün aileleri için kutu modelini ve sunum detaylarını ihtiyacınıza göre değerlendiriyoruz.',
			items: [
				{ title: 'Yüzük ve küpe kutuları', text: 'Küçük ölçekli takıların düzenli ve özenli sunumu için.' },
				{ title: 'Kolye ve bileklik kutuları', text: 'Takının formuna ve yerleşimine uygun kutu seçenekleri için.' },
				{ title: 'Set ve çok amaçlı kutular', text: 'Birden fazla parçanın birlikte sunulduğu koleksiyonlar için.' },
			],
		},
		process: {
			title: 'Fikirden üretim planına,\n*adım adım.*',
			items: [
				{ title: 'İhtiyacı tanımlıyoruz', text: 'Öncelikle takı türünüzü, kutudan beklentinizi, renk tercihlerinizi ve yaklaşık sipariş miktarınızı anlamaya odaklanıyoruz.' },
				{ title: 'Seçenekleri belirliyoruz', text: 'Kutu modeli, ölçü, renk ve logo uygulaması gibi detayları markanızın sunum anlayışıyla birlikte değerlendiriyoruz.' },
				{ title: 'Üretimi planlıyoruz', text: 'Üzerinde anlaşılan ürün özellikleri ve sipariş kapsamı doğrultusunda üretim planını netleştiriyoruz.' },
			],
		},
		endnote: 'Markanız için doğru kutu çözümünü birlikte belirleyelim.',
	},

	// Köşeli parantezler durdukça KVKK sayfası taslak sayılır (bkz. lib/privacy.ts).
	privacyPage: {
		company: '[Şirket unvanı]',
		address: '[Açık adres]',
		email: '[KVKK başvuru e-postası]',
		retention: '[Saklama süresi]',
	},
};

export type SiteContent = typeof siteContent;
